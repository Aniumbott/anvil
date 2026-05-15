import React, { useMemo } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { ACHIEVEMENTS } from '@/lib/achievements/definitions';
import { useAchievements } from '@/lib/store/achievements';

export default function AchievementsScreen() {
  const router = useRouter();
  const colors = useColors();
  const unlocked = useAchievements((s) => s.unlocked);

  const { earned, locked } = useMemo(() => {
    const earned: typeof ACHIEVEMENTS = [];
    const locked: typeof ACHIEVEMENTS = [];
    for (const a of ACHIEVEMENTS) {
      if (unlocked[a.id] !== undefined) earned.push(a);
      else locked.push(a);
    }
    earned.sort((a, b) => (unlocked[b.id] ?? 0) - (unlocked[a.id] ?? 0));
    return { earned, locked };
  }, [unlocked]);

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Profile · Achievements</Caption>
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
          <Display>Marks.</Display>
          <BodySm className="mt-2">
            {`${earned.length} of ${ACHIEVEMENTS.length} unlocked.`}
          </BodySm>
        </View>

        <Rule weight="thick" />

        {earned.length > 0 && (
          <View className="px-5 py-6">
            <View className="flex-row items-baseline justify-between mb-3">
              <Heading2>Earned</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">{earned.length}</NumMono>
            </View>
            <View className="gap-3">
              {earned.map((a) => (
                <Card key={a.id} variant="default" className="p-4">
                  <View className="flex-row items-baseline justify-between mb-1">
                    <Label>{a.title}</Label>
                    <Badge variant="accent">Unlocked</Badge>
                  </View>
                  <BodySm>{a.description}</BodySm>
                  <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
                    {`On ${new Date(unlocked[a.id] ?? Date.now()).toLocaleDateString()}`}
                  </Caption>
                </Card>
              ))}
            </View>
          </View>
        )}

        {locked.length > 0 && (
          <>
            <Rule weight="thick" />
            <View className="px-5 py-6">
              <View className="flex-row items-baseline justify-between mb-3">
                <Heading2>Locked</Heading2>
                <NumMono className="text-muted-fg dark:text-d-muted-fg">{locked.length}</NumMono>
              </View>
              <View className="gap-3">
                {locked.map((a) => (
                  <Card key={a.id} variant="default" className="p-4">
                    <Label className="mb-1">{a.title}</Label>
                    <BodySm>{a.description}</BodySm>
                  </Card>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
