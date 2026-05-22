import React from 'react';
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
  CloseButton,
  Display,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { useAllMobility } from '@/lib/repo/library';
import { useBody } from '@/lib/store/body';
import { haptic } from '@/lib/haptics';

export default function MobilityListScreen() {
  const router = useRouter();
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

  const customCount = MOBILITY_ROUTINES.filter((r) => r.id.startsWith('custom-mob-')).length;

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Mobility routines</Caption>
        <CloseButton />
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Mobility.</Display>
        <BodySm className="mt-2">
          {`${MOBILITY_ROUTINES.length} routines · timed sequences with auto-advance${
            customCount > 0 ? ` · ${customCount} yours` : ''
          }`}
        </BodySm>
      </View>

      <Rule weight="thick" />

      {/* New routine CTA — placed above the list so first-time users see it
          without scrolling. The bundled routines are good starting points
          but most lifters want a routine tuned to their gym / mobility
          deficits, so build-your-own gets a primary surface. */}
      <View className="px-5 py-4">
        <Button
          variant="primary"
          fullWidth
          hapticOnPress="medium"
          onPress={() => router.push('/body/mobility/new' as never)}
        >
          + Build a routine
        </Button>
      </View>

      <Rule />

      <View className="px-5 py-4">
        {MOBILITY_ROUTINES.map((r, i) => {
          const isCustom = r.id.startsWith('custom-mob-');
          return (
            <Pressable
              key={r.id}
              onPress={() => {
                haptic.light();
                router.push((`/body/mobility/${r.id}`) as never);
              }}
              android_ripple={null}
              accessibilityRole="button"
              accessibilityLabel={`${r.name}, ${r.estimatedMinutes} minutes${isCustom ? ', custom routine' : ''}`}
              className="mb-3"
            >
              <Card variant="default" className="p-4">
                <View className="flex-row items-baseline justify-between mb-2">
                  <NumMono className="text-muted-fg dark:text-d-muted-fg">
                    {String(i + 1).padStart(2, '0')}
                  </NumMono>
                  <View className="flex-row gap-2">
                    {isCustom && <Badge variant="accent">Custom</Badge>}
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
          );
        })}
      </View>
    </Screen>
  );
}
