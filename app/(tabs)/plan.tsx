import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Display,
  BodySm,
  Heading2,
  Body,
  Label,
  NumMono,
  Rule,
  Button,
  Card,
  Badge,
} from '@/components/ui';
import { GridBrut } from '@/components/ui/icons/BrutalistIcons';
import { allExercises, getExercise } from '@/lib/exerciseDb';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function PlanScreen() {
  const router = useRouter();
  const colors = useColors();
  const exerciseCount = allExercises().length;
  const draft = useWorkoutBuilder((s) => s.draft);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Programs · Library</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Plan.</Display>
        <BodySm className="mt-2">Templates, mesocycles, and the exercise library.</BodySm>
      </View>

      <Rule weight="thick" />

      {/* Current draft workout */}
      <View className="px-5 py-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Workout draft</Heading2>
          <Caption className="text-muted-fg dark:text-d-muted-fg">
            {draft ? `${draft.exercises.length} exercises` : 'empty'}
          </Caption>
        </View>

        {draft && draft.exercises.length > 0 ? (
          <Pressable
            onPress={() => {
              haptic.light();
              router.push('/builder');
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel={`Open draft ${draft.name}`}
          >
            <Card variant="default" className="p-4">
              <Label>{draft.name}</Label>
              <View className="mt-3 flex-row flex-wrap gap-2">
                {draft.exercises.slice(0, 4).map((dex, i) => {
                  const ex = getExercise(dex.exerciseRef);
                  return (
                    <Badge key={`${dex.exerciseRef}-${i}`}>
                      {ex?.name ?? dex.exerciseRef}
                    </Badge>
                  );
                })}
                {draft.exercises.length > 4 && (
                  <Badge>{`+${draft.exercises.length - 4} more`}</Badge>
                )}
              </View>
              <View className="mt-3 pt-3 border-t border-fg/30 dark:border-d-fg/30 flex-row justify-between">
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  rest {draft.defaultRestSeconds}s
                </NumMono>
                <Label className="text-fg dark:text-d-fg">Edit ▸</Label>
              </View>
            </Card>
          </Pressable>
        ) : (
          <Card variant="default" className="p-5">
            <View className="items-center py-4">
              <View className="w-16 h-16 border-2 border-fg dark:border-d-fg items-center justify-center mb-4">
                <GridBrut size={28} color={colors.fg} strokeWidth={2.5} />
              </View>
              <Heading2 className="text-center mb-1">No draft yet</Heading2>
              <Body className="text-center text-muted-fg dark:text-d-muted-fg max-w-[260px]">
                Build a workout by picking exercises from the library.
              </Body>
              <View className="mt-5 w-full max-w-[260px]">
                <Button variant="primary" fullWidth onPress={() => router.push('/builder')}>
                  New workout
                </Button>
              </View>
            </View>
          </Card>
        )}
      </View>

      <Rule />

      {/* Exercise Library */}
      <View className="px-5 py-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Exercise library</Heading2>
          <Caption className="text-muted-fg dark:text-d-muted-fg">{exerciseCount} entries</Caption>
        </View>
        <Body className="mb-4 text-muted-fg dark:text-d-muted-fg">
          Search by name, filter by equipment, see muscle activation on the body map.
        </Body>
        <Button variant="secondary" fullWidth onPress={() => router.push('/library')}>
          Open library ▸
        </Button>
      </View>
    </Screen>
  );
}
