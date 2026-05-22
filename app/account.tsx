import React, { useCallback, useEffect, useState } from 'react';
import { View, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  CloseButton,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
  useToast,
} from '@/components/ui';
import { haptic } from '@/lib/haptics';
import { signOut, useAuth, useGoogleSignIn } from '@/lib/auth';
import {
  backupToCloud,
  fetchBackupMeta,
  restoreFromCloud,
  type CloudBackupMeta,
  NotSignedInError,
} from '@/lib/sync';

type MetaState =
  | { kind: 'loading' }
  | { kind: 'empty' }
  | { kind: 'present'; meta: CloudBackupMeta }
  | { kind: 'error'; message: string };

export default function AccountScreen() {
  const router = useRouter();
  const toast = useToast();
  const { user, configured, authError } = useAuth();
  const {
    signIn,
    signingIn,
    error: signInError,
    errorKind,
    redirectUri,
    ready,
    missingClientId,
  } = useGoogleSignIn();

  const [meta, setMeta] = useState<MetaState>({ kind: 'loading' });
  const [working, setWorking] = useState(false);

  const refreshMeta = useCallback(async () => {
    if (!user) {
      setMeta({ kind: 'empty' });
      return;
    }
    setMeta({ kind: 'loading' });
    try {
      const m = await fetchBackupMeta();
      setMeta(m ? { kind: 'present', meta: m } : { kind: 'empty' });
    } catch (e) {
      setMeta({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Could not read backup.',
      });
    }
  }, [user]);

  useEffect(() => {
    void refreshMeta();
  }, [refreshMeta]);

  // Surface sign-in errors as toasts. We ALSO render an inline diagnostic
  // card below the button so the user can act on it without scrolling back
  // up to find a transient toast — the most common failure modes (access
  // denied, redirect mismatch) need specific Google Cloud Console steps.
  useEffect(() => {
    if (signInError) {
      haptic.error();
      toast.show({ kind: 'error', message: signInError });
    }
  }, [signInError, toast]);

  const onSignOut = async () => {
    try {
      haptic.medium();
      await signOut();
      setMeta({ kind: 'empty' });
      toast.show({ kind: 'info', message: 'Signed out.' });
    } catch (e) {
      haptic.error();
      toast.show({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Sign-out failed.',
      });
    }
  };

  const onBackup = async () => {
    setWorking(true);
    try {
      const m = await backupToCloud();
      setMeta({ kind: 'present', meta: m });
      haptic.success();
      toast.show({
        kind: 'success',
        message: `Backed up ${m.sessionsCount} sessions, ${m.checkinsCount} check-ins.`,
      });
    } catch (e) {
      haptic.error();
      const msg =
        e instanceof NotSignedInError
          ? 'Sign in before backing up.'
          : e instanceof Error
            ? e.message
            : 'Backup failed.';
      toast.show({ kind: 'error', message: msg });
    } finally {
      setWorking(false);
    }
  };

  const onRestore = async () => {
    setWorking(true);
    try {
      await restoreFromCloud();
      haptic.success();
      toast.show({ kind: 'success', message: 'Restored from cloud.' });
    } catch (e) {
      haptic.error();
      toast.show({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Restore failed.',
      });
    } finally {
      setWorking(false);
    }
  };

  // Surface auth setup errors as toasts (e.g. invalid Firebase config keys).
  useEffect(() => {
    if (authError) {
      haptic.error();
      toast.show({ kind: 'error', message: `Auth setup: ${authError}` });
    }
  }, [authError, toast]);

  if (!configured) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Account · cloud</Caption>
          <CloseButton hapticOnPress={null} />
        </View>
        <Rule />
        <View className="px-5 pt-6 pb-4">
          <Display>Account.</Display>
          <BodySm className="mt-2">
            Firebase isn't configured. Add EXPO_PUBLIC_FIREBASE_* values to .env.local and
            restart Expo. The rest of Anvil works locally without it.
          </BodySm>
        </View>
        <Rule weight="thick" />
        <View className="px-5 py-6">
          <Button variant="primary" fullWidth onPress={() => router.back()}>
            Back to settings
          </Button>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Account · cloud</Caption>
        <CloseButton />
      </View>
      <Rule />

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-6 pb-4">
          <Display>Account.</Display>
          <BodySm className="mt-2">
            Sign in with Google to enable cloud backup. Anvil works fully offline without an account.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Auth status */}
        <View className="px-5 py-6">
          <View className="flex-row items-baseline justify-between mb-2">
            <Heading2>Status</Heading2>
            {user === undefined ? (
              <Badge>Loading</Badge>
            ) : user ? (
              <Badge variant="success">Signed in</Badge>
            ) : (
              <Badge>Signed out</Badge>
            )}
          </View>
          {user && (
            <Card variant="default" className="p-3 mt-2">
              <View className="flex-row items-baseline justify-between">
                <Caption>Email</Caption>
                <NumMono numberOfLines={1} className="max-w-[220px]">
                  {user.email ?? '(none)'}
                </NumMono>
              </View>
              {user.displayName && (
                <View className="flex-row items-baseline justify-between mt-2">
                  <Caption>Name</Caption>
                  <NumMono numberOfLines={1} className="max-w-[220px]">
                    {user.displayName}
                  </NumMono>
                </View>
              )}
              <View className="flex-row items-baseline justify-between mt-2">
                <Caption>UID</Caption>
                <NumMono numberOfLines={1} className="max-w-[180px]">
                  {user.uid}
                </NumMono>
              </View>
            </Card>
          )}
        </View>

        <Rule />

        {/* Sign in / out */}
        <View className="px-5 py-6 gap-3">
          {user ? (
            <Button
              variant="secondary"
              fullWidth
              hapticOnPress="medium"
              onPress={onSignOut}
            >
              Sign out
            </Button>
          ) : missingClientId ? (
            // Android/iOS without the OAuth Web Client ID configured.
            // Web sign-in uses Firebase's popup and doesn't need this var,
            // but native (Expo Go included) needs an explicit Web Client ID
            // from Google Cloud / Firebase. We surface the full setup path
            // inline so the user doesn't have to leave the app to find it.
            //
            // Sign-in is OPTIONAL — Anvil works fully offline. We frame it
            // that way so the user doesn't feel blocked.
            <>
              <Card variant="default" className="p-4">
                <Caption className="text-accent dark:text-d-accent mb-2">
                  ANDROID SIGN-IN SETUP
                </Caption>
                <BodySm className="mb-3">
                  Anvil's native Google sign-in needs your Firebase Web Client ID
                  — a one-time setup. Cloud backup is optional; everything else
                  works offline without an account.
                </BodySm>
                <View className="gap-2 mb-3">
                  <BodySm className="text-muted-fg dark:text-d-muted-fg">
                    1. Firebase Console → Authentication → Sign-in method → Google → enable + save.
                  </BodySm>
                  <BodySm className="text-muted-fg dark:text-d-muted-fg">
                    2. Under "Web SDK configuration", copy the Web client ID
                    (format: <Label>123-abc.apps.googleusercontent.com</Label>).
                  </BodySm>
                  <BodySm className="text-muted-fg dark:text-d-muted-fg">
                    3. Add this line to .env.local at the project root:
                  </BodySm>
                  <View className="bg-surface dark:bg-d-surface border-2 border-fg dark:border-d-fg px-3 py-2">
                    <NumMono className="text-num-mono">
                      EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=&lt;your-id&gt;
                    </NumMono>
                  </View>
                  <BodySm className="text-muted-fg dark:text-d-muted-fg mt-1">
                    4. Restart Expo with cache cleared so the bundle picks up
                    the new value:
                  </BodySm>
                  <View className="bg-surface dark:bg-d-surface border-2 border-fg dark:border-d-fg px-3 py-2">
                    <NumMono className="text-num-mono">npx expo start -c</NumMono>
                  </View>
                  {redirectUri && (
                    <>
                      <BodySm className="text-muted-fg dark:text-d-muted-fg mt-3">
                        5. In Google Cloud Console → Credentials → your Web OAuth
                        client → Authorized redirect URIs, add:
                      </BodySm>
                      <View className="bg-surface dark:bg-d-surface border-2 border-fg dark:border-d-fg px-3 py-2">
                        <NumMono className="text-num-mono" numberOfLines={2}>
                          {redirectUri}
                        </NumMono>
                      </View>
                      <BodySm className="text-muted-fg dark:text-d-muted-fg mt-1">
                        6. If the OAuth consent screen is in Testing mode, add
                        your Google account email to its Test users list.
                      </BodySm>
                    </>
                  )}
                </View>
                <Button
                  variant="secondary"
                  fullWidth
                  hapticOnPress="light"
                  onPress={() => {
                    void Linking.openURL(
                      'https://console.firebase.google.com/',
                    );
                  }}
                >
                  Open Firebase Console ↗
                </Button>
              </Card>
              <BodySm className="text-muted-fg dark:text-d-muted-fg text-center mt-1">
                On web? Sign-in works without setup — open Anvil in a browser
                and tap Sign in with Google there.
              </BodySm>
            </>
          ) : (
            <>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                hapticOnPress={null}
                loading={signingIn}
                disabled={!ready || signingIn}
                onPress={signIn}
              >
                {signingIn ? 'Signing in…' : 'Sign in with Google'}
              </Button>
              {signInError && (
                <SignInDiagnosticCard
                  message={signInError}
                  kind={errorKind}
                  redirectUri={redirectUri}
                />
              )}
            </>
          )}
        </View>

        {user && (
          <>
            <Rule />

            {/* Backup */}
            <View className="px-5 py-6">
              <Heading2 className="mb-3">Cloud backup</Heading2>
              {meta.kind === 'present' ? (
                <Card variant="default" className="p-4">
                  <View className="flex-row items-baseline justify-between">
                    <Label>Last backup</Label>
                    <NumMono>
                      {meta.meta.uploadedAt ? formatDate(meta.meta.uploadedAt) : '—'}
                    </NumMono>
                  </View>
                  <View className="flex-row items-baseline justify-between mt-2">
                    <Label>Sessions</Label>
                    <NumMono>{meta.meta.sessionsCount}</NumMono>
                  </View>
                  <View className="flex-row items-baseline justify-between mt-2">
                    <Label>Check-ins</Label>
                    <NumMono>{meta.meta.checkinsCount}</NumMono>
                  </View>
                  <View className="flex-row items-baseline justify-between mt-2">
                    <Label>Size</Label>
                    <NumMono>{formatBytes(meta.meta.byteSize)}</NumMono>
                  </View>
                </Card>
              ) : meta.kind === 'empty' ? (
                <Body className="text-muted-fg dark:text-d-muted-fg">
                  No backup yet. Tap Backup now to upload current state.
                </Body>
              ) : meta.kind === 'error' ? (
                <Card variant="default" className="p-4">
                  <Caption className="text-accent mb-1">COULD NOT READ BACKUP</Caption>
                  <BodySm>{meta.message}</BodySm>
                  <View className="mt-3">
                    <Button variant="secondary" fullWidth onPress={refreshMeta}>
                      Retry
                    </Button>
                  </View>
                </Card>
              ) : (
                <Body className="text-muted-fg dark:text-d-muted-fg">Loading…</Body>
              )}

              <View className="mt-4 gap-3">
                <Button
                  variant="primary"
                  fullWidth
                  hapticOnPress={null}
                  loading={working}
                  disabled={working}
                  onPress={onBackup}
                >
                  {working
                    ? 'Working…'
                    : meta.kind === 'present'
                      ? 'Back up again'
                      : 'Backup now'}
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  hapticOnPress={null}
                  loading={working}
                  disabled={working || meta.kind !== 'present'}
                  onPress={onRestore}
                >
                  Restore from cloud
                </Button>
                <BodySm className="text-muted-fg dark:text-d-muted-fg">
                  Restore overwrites every local store with the latest cloud snapshot. Make a
                  fresh backup first if your local data is newer.
                </BodySm>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

/**
 * Diagnostic card rendered below the "Sign in with Google" button when the
 * OAuth flow returns an error. The most common failure on Android is Google
 * returning `access_denied` because:
 *   1. The OAuth Consent Screen is still in "Testing" mode and the
 *      signing-in Google account isn't on the test users list, OR
 *   2. The Expo redirect URI (shown below) isn't authorized in the OAuth
 *      Web Client's redirect URI list.
 *
 * The card shows the actual redirect URI so the user can copy it directly
 * into Google Cloud Console without guessing what Expo is sending.
 */
function SignInDiagnosticCard({
  message,
  kind,
  redirectUri,
}: {
  message: string;
  kind: GoogleSignInErrorKindLocal | null;
  redirectUri: string | null;
}) {
  const showAccessSteps =
    kind === 'access-denied' || kind === 'redirect-mismatch' || kind === 'unknown';
  return (
    <Card variant="default" className="p-4 mt-3 border-accent dark:border-d-accent">
      <Caption className="text-accent dark:text-d-accent mb-2">SIGN-IN FAILED</Caption>
      <BodySm className="mb-3">{message}</BodySm>

      {redirectUri && (
        <View className="mb-3">
          <BodySm className="text-muted-fg dark:text-d-muted-fg mb-1">
            Anvil sends this redirect URI to Google:
          </BodySm>
          <View className="bg-surface dark:bg-d-surface border-2 border-fg dark:border-d-fg px-3 py-2">
            <NumMono className="text-num-mono" numberOfLines={2}>
              {redirectUri}
            </NumMono>
          </View>
        </View>
      )}

      {showAccessSteps && (
        <View className="gap-2 mb-3">
          <BodySm className="text-muted-fg dark:text-d-muted-fg">
            Two things to check in Google Cloud Console (the same project as your Firebase config):
          </BodySm>
          <BodySm className="text-muted-fg dark:text-d-muted-fg">
            1. <Label>OAuth consent screen</Label> → if it's in <Label>Testing</Label> mode, add your Google
            account email to <Label>Test users</Label>. Publish the app to skip this entirely.
          </BodySm>
          <BodySm className="text-muted-fg dark:text-d-muted-fg">
            2. <Label>Credentials</Label> → open the Web OAuth client → paste the redirect URI above
            into <Label>Authorized redirect URIs</Label>. Save.
          </BodySm>
          <BodySm className="text-muted-fg dark:text-d-muted-fg">
            Then close + re-open Anvil and tap Sign in again.
          </BodySm>
        </View>
      )}

      <Button
        variant="secondary"
        fullWidth
        hapticOnPress="light"
        onPress={() => {
          void Linking.openURL('https://console.cloud.google.com/apis/credentials');
        }}
      >
        Open Google Cloud Credentials ↗
      </Button>
    </Card>
  );
}

/** Local mirror of the auth error kind so this file doesn't need to import the type explicitly. */
type GoogleSignInErrorKindLocal =
  | 'access-denied'
  | 'redirect-mismatch'
  | 'invalid-client'
  | 'missing-id-token'
  | 'firebase'
  | 'unknown';

function formatDate(d: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
