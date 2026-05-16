import React, { useEffect, useState } from 'react';
import { View, Pressable } from 'react-native';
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
  EmptyState,
  Heading2,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut, MessageBrut } from '@/components/ui/icons/BrutalistIcons';
import { useCoach } from '@/lib/store/coach';
import { readKey } from '@/lib/gemini';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

/**
 * Conversations list — pushed from the Coach tab via "Open conversations".
 *
 * Previously lived at `app/coach/index.tsx` which collided with the
 * `(tabs)/coach.tsx` route (both resolve to `/coach`) and made the
 * "Open conversations" button a no-op. Moved to `/coach/threads`.
 */
export default function CoachThreadsScreen() {
  const router = useRouter();
  const colors = useColors();
  const threads = useCoach((s) => s.threads);
  const createThread = useCoach((s) => s.createThread);
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    void readKey().then((k) => {
      if (alive) setHasKey(Boolean(k));
    });
    return () => {
      alive = false;
    };
  }, []);

  const startNew = () => {
    haptic.light();
    const id = createThread('New conversation', 'general');
    router.push((`/coach/${id}`) as never);
  };

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Gemini · Coach</Caption>
        <Pressable
          onPress={() => {
            haptic.light();
            router.back();
          }}
          android_ripple={null}
          accessibilityLabel="Close"
          hitSlop={{ top: 11, bottom: 11, left: 11, right: 11 }}
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Coach.</Display>
        <BodySm className="mt-2">
          AI program tuning, exercise Q&A, weekly recap. Uses your Gemini AI Studio key locally.
        </BodySm>
      </View>

      <Rule weight="thick" />

      {hasKey === false ? (
        <EmptyState
          icon={MessageBrut}
          title="Add your Gemini key"
          body="Anvil uses your free Gemini AI Studio key locally. Add it once and enable program personalization + Q&A."
          action={{
            label: 'Configure key',
            onPress: () => router.push('/coach/key' as never),
          }}
        />
      ) : (
        <>
          <View className="px-5 py-6 gap-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              hapticOnPress="heavy"
              onPress={() => router.push('/coach/design' as never)}
            >
              Design a program ▸
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onPress={() => router.push('/coach/recap' as never)}
            >
              Weekly recap
            </Button>
            <Button variant="primary" size="lg" fullWidth hapticOnPress="heavy" onPress={startNew}>
              New conversation
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onPress={() => router.push('/coach/key' as never)}
            >
              Gemini key
            </Button>
          </View>

          <Rule />

          <View className="px-5 py-6">
            <View className="flex-row items-baseline justify-between mb-3">
              <Heading2>Conversations</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">{threads.length}</NumMono>
            </View>

            {threads.length === 0 ? (
              <Card variant="default" className="p-5">
                <View className="items-center py-2">
                  <View className="w-16 h-16 border-2 border-fg dark:border-d-fg items-center justify-center mb-4">
                    <MessageBrut size={28} color={colors.fg} strokeWidth={2.5} />
                  </View>
                  <Body className="text-center text-muted-fg dark:text-d-muted-fg max-w-[260px]">
                    Ask programming questions, exercise swaps, or get a form check. No prior history needed.
                  </Body>
                </View>
              </Card>
            ) : (
              threads.slice(0, 20).map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    haptic.light();
                    router.push((`/coach/${t.id}`) as never);
                  }}
                  android_ripple={null}
                  accessibilityRole="button"
                  accessibilityLabel={`Open conversation ${t.title}`}
                  className="mb-3"
                >
                  <Card variant="default" className="p-4">
                    <View className="flex-row items-baseline justify-between mb-1">
                      <Label className="flex-1">{t.title}</Label>
                      <Badge>{`${t.messages.length}`}</Badge>
                    </View>
                    <BodySm className="text-muted-fg dark:text-d-muted-fg">
                      {t.messages[t.messages.length - 1]?.content.slice(0, 100) ?? 'No messages yet.'}
                    </BodySm>
                    <View className="mt-3 pt-3 border-t border-fg/30 dark:border-d-fg/30 flex-row justify-between">
                      <NumMono className="text-muted-fg dark:text-d-muted-fg">
                        {shortDate(t.updatedAt)}
                      </NumMono>
                      <Label className="text-fg dark:text-d-fg">Open ▸</Label>
                    </View>
                  </Card>
                </Pressable>
              ))
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

function shortDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
