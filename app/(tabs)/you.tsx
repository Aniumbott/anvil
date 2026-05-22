import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  Rule,
  SegmentedControl,
  useToast,
} from '@/components/ui';
import { useTheme, THEME_OPTIONS } from '@/design/theme';
import { useSettings, type FeedbackMode, type WeightUnit, type DistanceUnit } from '@/lib/settings';
import { useLibrary } from '@/lib/store/library';
import { syncLibrary } from '@/lib/repo/library';
import { isFirebaseConfigured } from '@/lib/firebase';
import { useProfile } from '@/lib/store/profile';
import { useOnboarding } from '@/lib/store/onboarding';
import { useOnboardingUsage } from '@/lib/store/onboardingUsage';

const FEEDBACK_OPTIONS: ReadonlyArray<{ value: FeedbackMode; label: string }> = [
  { value: 'silent', label: 'Silent' },
  { value: 'haptic', label: 'Haptic' },
  { value: 'anvil', label: 'Anvil' },
];

const WEIGHT_OPTIONS: ReadonlyArray<{ value: WeightUnit; label: string }> = [
  { value: 'kg', label: 'KG' },
  { value: 'lb', label: 'LB' },
];

const DISTANCE_OPTIONS: ReadonlyArray<{ value: DistanceUnit; label: string }> = [
  { value: 'km', label: 'KM' },
  { value: 'mi', label: 'MI' },
];

function formatSyncedAt(ts: number): string {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function YouScreen() {
  const router = useRouter();
  const { preference, setPreference } = useTheme();
  const toast = useToast();
  const feedbackMode = useSettings((s) => s.feedbackMode);
  const setFeedbackMode = useSettings((s) => s.setFeedbackMode);
  const units = useSettings((s) => s.units);
  const setWeightUnit = useSettings((s) => s.setWeightUnit);
  const setDistanceUnit = useSettings((s) => s.setDistanceUnit);
  const librarySyncedAt = useLibrary((s) => s.syncedAt);
  const librarySyncStatus = useLibrary((s) => s.status);
  const profile = useProfile((s) => s.profile);
  const resetOnboarding = useOnboarding((s) => s.reset);

  const profileFields: { key: string; filled: boolean; label: string }[] = [
    { key: 'displayName', filled: Boolean(profile.displayName), label: 'name' },
    { key: 'dob', filled: Boolean(profile.dob), label: 'date of birth' },
    { key: 'gender', filled: Boolean(profile.gender), label: 'sex' },
    { key: 'heightCm', filled: Boolean(profile.heightCm), label: 'height' },
    {
      key: 'trainingYears',
      filled: profile.trainingYears !== undefined,
      label: 'training years',
    },
  ];
  const profileFilledCount = profileFields.filter((f) => f.filled).length;
  const profilePercent = Math.round((profileFilledCount / profileFields.length) * 100);
  const profileNextMissing = profileFields.find((f) => !f.filled);

  const onSyncLibrary = async () => {
    try {
      await syncLibrary({ force: true });
      toast.show({ kind: 'success', message: 'Library synced.' });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Sync failed.';
      toast.show({ kind: 'error', message });
    }
  };

  const onRerunOnboarding = () => {
    if (
      typeof window !== 'undefined' &&
      typeof window.confirm === 'function' &&
      !window.confirm('Run onboarding again? Your existing data stays. You can re-generate a starter program.')
    ) {
      return;
    }
    // Press feedback is supplied by the Button's hapticOnPress="medium".
    resetOnboarding();
    // Also reset the shared onboarding-AI usage cap so the user gets a
    // fresh "Generate" run instead of being stuck on "AI CAP REACHED"
    // from prior runs (the cap is meant to prevent abuse, not to block
    // legitimate re-onboarding).
    useOnboardingUsage.getState().reset();
    router.replace('/onboarding' as never);
  };

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Profile · Settings · Integrations</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>You.</Display>
        <BodySm className="mt-2">Theme, haptics, units, Gemini key, data export.</BodySm>
      </View>

      <Rule weight="thick" />

      {/* ─── DISPLAY ─── */}
      <View className="px-5 py-4">
        <Caption className="text-muted-fg dark:text-d-muted-fg">DISPLAY</Caption>
      </View>

      <View className="px-5 pb-6">
        <Heading2 className="mb-1">Theme</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-4">
          {preference === 'system'
            ? 'Following your device setting.'
            : preference === 'light'
              ? 'Cream paper. Recommended.'
              : 'Inverted paper, for low-light sessions.'}
        </Body>
        <SegmentedControl
          options={THEME_OPTIONS}
          value={preference}
          onChange={setPreference}
          accessibilityLabel="App theme"
        />
      </View>

      <Rule />

      <View className="px-5 py-6">
        <Heading2 className="mb-1">Feedback</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-4">
          {feedbackMode === 'silent'
            ? 'No press feedback. Pure visual.'
            : feedbackMode === 'haptic'
              ? 'Vibration on press, set log, and PR detection (Android only).'
              : 'Brutalist anvil samples (tap · clang · heavy · error) on every press. Cross-platform.'}
        </Body>
        <SegmentedControl
          options={FEEDBACK_OPTIONS}
          value={feedbackMode}
          onChange={setFeedbackMode}
          accessibilityLabel="Feedback mode"
        />
      </View>

      <Rule />

      <View className="px-5 py-6">
        <Heading2 className="mb-3">Units</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-2">Weight</Body>
        <SegmentedControl
          options={WEIGHT_OPTIONS}
          value={units.weight}
          onChange={setWeightUnit}
          accessibilityLabel="Weight unit"
        />
        <Body className="text-muted-fg dark:text-d-muted-fg mb-2 mt-5">Distance</Body>
        <SegmentedControl
          options={DISTANCE_OPTIONS}
          value={units.distance}
          onChange={setDistanceUnit}
          accessibilityLabel="Distance unit"
        />
      </View>

      <Rule weight="thick" />

      {/* ─── PROFILE ─── */}
      <View className="px-5 py-4">
        <Caption className="text-muted-fg dark:text-d-muted-fg">PROFILE</Caption>
      </View>

      <View className="px-5 pb-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Profile</Heading2>
          <Badge variant={profilePercent === 100 ? 'success' : 'default'}>
            {`${profilePercent}% complete`}
          </Badge>
        </View>
        {profilePercent < 100 && profileNextMissing && (
          <BodySm className="mb-3 text-muted-fg dark:text-d-muted-fg">
            {`Add your ${profileNextMissing.label} to unlock better Coach context and strength standards.`}
          </BodySm>
        )}
        <View className="gap-3">
          <Button
            variant="primary"
            fullWidth
            onPress={() => router.push('/profile' as never)}
          >
            Edit profile
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onPress={() => router.push('/achievements' as never)}
          >
            Achievements
          </Button>
        </View>
      </View>

      <Rule weight="thick" />

      {/* ─── ACCOUNT & COACH ─── */}
      <View className="px-5 py-4">
        <Caption className="text-muted-fg dark:text-d-muted-fg">ACCOUNT & COACH</Caption>
      </View>

      <View className="px-5 pb-6">
        <View className="gap-3">
          <Button
            variant="primary"
            fullWidth
            onPress={() => router.push('/account' as never)}
          >
            Log in + Backup
          </Button>
          <Button variant="secondary" fullWidth onPress={() => router.push('/coach/key' as never)}>
            Configure Gemini key
          </Button>
        </View>
      </View>

      <Rule weight="thick" />

      {/* ─── DATA ─── */}
      <View className="px-5 py-4">
        <Caption className="text-muted-fg dark:text-d-muted-fg">DATA</Caption>
      </View>

      <View className="px-5 pb-6">
        <View className="gap-3">
          <Button
            variant="secondary"
            fullWidth
            onPress={() => router.push('/export' as never)}
          >
            Export data
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onPress={() => router.push('/analytics' as never)}
          >
            Analytics
          </Button>
          {/* Health Connect needs a native Android module
              (react-native-health-connect) which doesn't run in Expo Go —
              an EAS Dev Build is required. Rather than ship a disabled
              button labeled "Phase 8" we explain the constraint and the
              manual-entry surfaces that cover the same data today. When
              we move off Expo Go this card swaps in for the real toggle. */}
          <Card variant="default" className="p-4">
            <View className="flex-row items-baseline justify-between mb-2">
              <Caption className="text-muted-fg dark:text-d-muted-fg">HEALTH SYNC</Caption>
              <Badge>EAS only</Badge>
            </View>
            <Body className="mb-2">Health Connect</Body>
            <BodySm className="text-muted-fg dark:text-d-muted-fg mb-2">
              Anvil could pull bodyweight, sleep, and heart-rate from Android
              Health Connect once the app is built with EAS instead of Expo Go
              — the native module can't run in Expo Go regardless of code.
            </BodySm>
            <BodySm className="text-muted-fg dark:text-d-muted-fg">
              Until then, log bodyweight + sleep in <Label>Body → Check-in</Label>
              {' '}and heart-rate per cardio session in <Label>Cardio → Log</Label>.
              Every field this would auto-fill already has a manual path.
            </BodySm>
          </Card>
        </View>
      </View>

      <Rule />

      <View className="px-5 py-6">
        <Heading2 className="mb-1">Library sync</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-4">
          {!isFirebaseConfigured()
            ? 'Firebase not configured. Library content is bundled.'
            : librarySyncedAt === null
              ? 'Never synced. Tap to fetch the latest library data from the cloud.'
              : `Last synced ${formatSyncedAt(librarySyncedAt)}. Cached for offline use.`}
        </Body>
        <Button
          variant="secondary"
          fullWidth
          disabled={!isFirebaseConfigured() || librarySyncStatus === 'syncing'}
          onPress={onSyncLibrary}
        >
          {librarySyncStatus === 'syncing' ? 'Syncing…' : 'Sync library now'}
        </Button>
      </View>

      <Rule weight="thick" />

      {/* ─── RESET ─── */}
      <View className="px-5 py-4">
        <Caption className="text-muted-fg dark:text-d-muted-fg">RESET</Caption>
      </View>

      <View className="px-5 pb-6">
        <Heading2 className="mb-1">Re-run onboarding</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-4">
          Walk through the setup wizard again. Your sessions, custom exercises,
          and saved programs stay intact.
        </Body>
        <Button variant="secondary" fullWidth hapticOnPress="medium" onPress={onRerunOnboarding}>
          Run onboarding again
        </Button>
      </View>
    </Screen>
  );
}
