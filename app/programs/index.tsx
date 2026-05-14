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
import { PROGRAMS } from '@/data/programs';
import { usePrograms } from '@/lib/store/programs';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function ProgramsListScreen() {
  const router = useRouter();
  const colors = useColors();
  const activeProgramId = usePrograms((s) => s.activeProgramId);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Programs · Templates</Caption>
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
        <Display>Programs.</Display>
        <BodySm className="mt-2">
          {PROGRAMS.length} battle-tested templates. Pick one as your active program
          and start its workouts from the Train tab.
        </BodySm>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-4">
        {PROGRAMS.map((p, i) => {
          const isActive = p.id === activeProgramId;
          return (
            <Pressable
              key={p.id}
              onPress={() => {
                haptic.light();
                router.push(`/programs/${p.id}`);
              }}
              android_ripple={null}
              accessibilityRole="button"
              accessibilityLabel={`${p.name} · ${p.description}`}
              className="mb-3"
            >
              <Card variant="default" className="p-4">
                <View className="flex-row items-baseline justify-between mb-2">
                  <NumMono className="text-muted-fg dark:text-d-muted-fg">
                    {String(i + 1).padStart(2, '0')}
                  </NumMono>
                  {isActive ? <Badge variant="accent">Active</Badge> : null}
                </View>
                <Label className="mb-2">{p.name}</Label>
                <Body className="text-muted-fg dark:text-d-muted-fg mb-3">
                  {p.description}
                </Body>
                <View className="flex-row items-baseline justify-between border-t-2 border-fg/30 dark:border-d-fg/30 pt-3 gap-3">
                  <NumMono className="text-muted-fg dark:text-d-muted-fg">
                    {p.daysPerWeek} day{p.daysPerWeek === 1 ? '' : 's'} · {p.workouts.length} workout
                    {p.workouts.length === 1 ? '' : 's'}
                  </NumMono>
                  <Label className="text-fg dark:text-d-fg">View ▸</Label>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
