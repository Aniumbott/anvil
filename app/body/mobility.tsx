import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Caption,
  Card,
  Display,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useAllMobility } from '@/lib/repo/library';
import { useBody } from '@/lib/store/body';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function MobilityListScreen() {
  const router = useRouter();
  const colors = useColors();
  const mobilityLog = useBody((s) => s.mobility);
  const MOBILITY_ROUTINES = useAllMobility();

  // Count completions per routine
  const completions = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of mobilityLog) {
      map[e.routineId] = (map[e.routineId] ?? 0) + 1;
    }
    return map;
  }, [mobilityLog]);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Mobility routines</Caption>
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

      <View className="px-5 pt-6 pb-4">
        <Display>Mobility.</Display>
        <BodySm className="mt-2">
          {`${MOBILITY_ROUTINES.length} routines · timed sequences with auto-advance`}
        </BodySm>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-4">
        {MOBILITY_ROUTINES.map((r, i) => (
          <Pressable
            key={r.id}
            onPress={() => {
              haptic.light();
              router.push((`/body/mobility/${r.id}`) as never);
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel={`${r.name}, ${r.estimatedMinutes} minutes`}
            className="mb-3"
          >
            <Card variant="default" className="p-4">
              <View className="flex-row items-baseline justify-between mb-2">
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {String(i + 1).padStart(2, '0')}
                </NumMono>
                <View className="flex-row gap-2">
                  <Badge>{r.category}</Badge>
                  {completions[r.id] ? (
                    <Badge variant="success">{`${completions[r.id]}×`}</Badge>
                  ) : null}
                </View>
              </View>
              <Label className="mb-2">{r.name}</Label>
              <Body className="text-muted-fg dark:text-d-muted-fg mb-3">{r.description}</Body>
              <View className="flex-row items-baseline justify-between border-t-2 border-fg/30 dark:border-d-fg/30 pt-3">
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {`${r.moves.length} moves · ~${r.estimatedMinutes} min`}
                </NumMono>
                <Label className="text-fg dark:text-d-fg">Start ▸</Label>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
