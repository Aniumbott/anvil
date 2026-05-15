import React, { useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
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
  NumMono,
  Rule,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { generateWeeklyRecap } from '@/lib/agent/weeklyRecap';
import { errorToMessage } from '@/lib/agent/types';
import { useRecaps, lastMondayKey } from '@/lib/store/recap';
import { useSettings } from '@/lib/settings';

export default function RecapScreen() {
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();
  const recaps = useRecaps((s) => s.recaps);
  const saveRecap = useRecaps((s) => s.save);
  const markRead = useRecaps((s) => s.markRead);
  const weightUnit = useSettings((s) => s.units.weight);

  const list = Object.values(recaps).sort((a, b) => b.generatedAt - a.generatedAt);
  const [working, setWorking] = useState(false);

  const onGenerate = async () => {
    setWorking(true);
    haptic.light();
    const result = await generateWeeklyRecap();
    setWorking(false);
    if (!result.ok) {
      haptic.error();
      toast.show({ kind: 'error', message: errorToMessage(result.error) });
      return;
    }
    const weekKey = lastMondayKey();
    saveRecap({
      weekKey,
      stats: result.stats,
      narrative: result.narrative,
      generatedAt: Date.now(),
      read: true,
    });
    haptic.success();
    toast.show({ kind: 'success', message: 'Recap generated.' });
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Coach · Weekly recap</Caption>
        <Pressable
          onPress={() => {
            haptic.light();
            router.back();
          }}
          android_ripple={null}
          accessibilityLabel="Close"
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-6 pb-4">
          <Display>Recap.</Display>
          <BodySm className="mt-2">
            A 200-word narrative of your last 7 days, grounded in your logged sessions and PRs.
            Coach calls it like it is — strong week, recovery week, off-week.
          </BodySm>
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-6">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={working}
            disabled={working}
            hapticOnPress={null}
            onPress={onGenerate}
          >
            {working ? 'Coach is writing…' : 'Generate this week ▸'}
          </Button>
          <BodySm className="mt-2 text-muted-fg dark:text-d-muted-fg">
            Uses one Gemini call. Free quota covers ~1500/day.
          </BodySm>
        </View>

        <Rule />

        <View className="px-5 py-6">
          <View className="flex-row items-baseline justify-between mb-3">
            <Heading2>Past recaps</Heading2>
            <NumMono className="text-muted-fg dark:text-d-muted-fg">{list.length}</NumMono>
          </View>

          {list.length === 0 ? (
            <Body className="text-muted-fg dark:text-d-muted-fg">
              No recaps yet. Tap Generate to make your first one.
            </Body>
          ) : (
            list.map((r) => (
              <Pressable
                key={r.weekKey}
                onPress={() => {
                  haptic.light();
                  if (!r.read) markRead(r.weekKey);
                }}
                android_ripple={null}
                accessibilityRole="button"
                className="mb-3"
              >
                <Card variant="default" className="p-4">
                  <View className="flex-row items-baseline justify-between mb-2">
                    <Label>{`Week of ${r.weekKey}`}</Label>
                    {!r.read && <Badge variant="accent">New</Badge>}
                  </View>
                  <View className="flex-row items-baseline gap-3 mb-3">
                    <NumMono>{`${r.stats.sessionsCompleted} sessions`}</NumMono>
                    <NumMono className="text-muted-fg dark:text-d-muted-fg">
                      {`${r.stats.totalVolumeKg} ${weightUnit}`}
                    </NumMono>
                    {r.stats.prList && (
                      <Badge variant="accent">{`${r.stats.prList.split(',').length} PR`}</Badge>
                    )}
                  </View>
                  <Body className="text-muted-fg dark:text-d-muted-fg">{r.narrative}</Body>
                </Card>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
