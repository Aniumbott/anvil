import React, { useCallback, useState } from 'react';
import { View, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { haptic } from '@/lib/haptics';
import {
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  IconActionChip,
  Label,
  NumMono,
  Rule,
  EmptyState,
} from '@/components/ui';
import { DesignBrut, KeyBrut, MessageBrut, PlateauBrut } from '@/components/ui/icons/BrutalistIcons';
import { stripMarkdown } from '@/components/ui';
import { useCoach } from '@/lib/store/coach';
import { readKey } from '@/lib/gemini';

export default function CoachScreen() {
  const router = useRouter();
  const threads = useCoach((s) => s.threads);
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  // Re-read the key every time the tab regains focus so a freshly-saved
  // key shows up without an app restart.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void readKey().then((k) => {
        if (alive) setHasKey(Boolean(k));
      });
      return () => {
        alive = false;
      };
    }, []),
  );

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Gemini · Personalize · Recap</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Coach.</Display>
        <BodySm className="mt-2">AI program tuning, exercise Q&A, weekly recaps.</BodySm>
      </View>

      <Rule weight="thick" />

      {hasKey === false ? (
        <EmptyState
          icon={MessageBrut}
          title="Add your Gemini key"
          body="Anvil uses your free Gemini AI Studio key locally. Add it once and never enter it again."
          action={{ label: 'Configure key', onPress: () => router.push('/coach/key' as never) }}
        />
      ) : (
        <View className="px-5 py-6 gap-4">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.push('/coach/threads' as never)}
          >
            Open conversations
          </Button>
          {/* Secondary actions compress into a single icon-chip row so the
              primary CTA stays visually dominant. Each chip keeps a 1-word
              label so the iconography doesn't have to carry all the meaning. */}
          <View className="flex-row gap-3">
            <IconActionChip
              icon={DesignBrut}
              label="Design"
              accessibilityLabel="Design a program with AI"
              onPress={() => router.push('/coach/design' as never)}
            />
            <IconActionChip
              icon={PlateauBrut}
              label="Plateau"
              accessibilityLabel="Plateau check — diagnose stalled progression"
              onPress={() => router.push('/coach/plateau' as never)}
            />
            <IconActionChip
              icon={KeyBrut}
              label="Key"
              accessibilityLabel="Configure Gemini key"
              onPress={() => router.push('/coach/key' as never)}
            />
          </View>

          {threads.length > 0 && (
            <>
              <Rule className="my-2" />
              <Heading2 className="mb-3">Recent</Heading2>
              {threads.slice(0, 3).map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    haptic.light();
                    router.push((`/coach/${t.id}`) as never);
                  }}
                  android_ripple={null}
                  accessibilityRole="button"
                  accessibilityLabel={`Open conversation ${t.title}`}
                >
                  <Card variant="default" className="p-4 mb-3">
                    <View className="flex-row items-baseline justify-between mb-1">
                      <Label className="flex-1">{t.title}</Label>
                      <NumMono className="text-muted-fg dark:text-d-muted-fg">
                        {`${t.messages.length} msg`}
                      </NumMono>
                    </View>
                    <Body className="text-muted-fg dark:text-d-muted-fg" numberOfLines={2}>
                      {t.messages.length > 0
                        ? stripMarkdown(t.messages[t.messages.length - 1]!.content).slice(0, 120)
                        : 'No messages yet.'}
                    </Body>
                  </Card>
                </Pressable>
              ))}
            </>
          )}
        </View>
      )}
    </Screen>
  );
}
