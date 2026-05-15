import React from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { getProgramById as getProgram } from '@/lib/repo/library';
import { getExercise } from '@/lib/exerciseDb';
import { usePrograms } from '@/lib/store/programs';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { useSession } from '@/lib/store/session';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { EQUIPMENT_LABELS } from '@/lib/types';

export default function ProgramDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const activeProgramId = usePrograms((s) => s.activeProgramId);
  const setActive = usePrograms((s) => s.setActive);
  const startNewDraft = useWorkoutBuilder((s) => s.startNew);
  const startActiveSession = useSession((s) => s.start);

  const program = id ? getProgram(id) : undefined;

  if (!program) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Program</Caption>
          <Pressable onPress={() => router.back()} android_ripple={null} accessibilityLabel="Close" className="p-1">
            <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
          </Pressable>
        </View>
        <Rule />
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Not found</Heading2>
          <BodySm className="text-center">No program matches that id.</BodySm>
          <View className="mt-6 w-full max-w-[280px]">
            <Button variant="primary" fullWidth onPress={() => router.back()}>
              Back
            </Button>
          </View>
        </View>
      </Screen>
    );
  }

  const isActive = program.id === activeProgramId;

  /** Convert a ProgramWorkout into a DraftWorkout and launch a session right away. */
  const startWorkoutSession = (workoutId: string) => {
    const w = program.workouts.find((x) => x.id === workoutId);
    if (!w) return;
    haptic.heavy();
    // Build an ephemeral draft from the program workout, store it, then start.
    const now = Date.now();
    const draft = {
      id: `program-${program.id}-${w.id}-${now}`,
      name: w.name,
      exercises: w.exercises.map((ex) => ({
        exerciseRef: ex.exerciseRef,
        sets: Array.from({ length: ex.sets }, () => ({
          reps: ex.reps,
          weightKg: 0,
        })),
      })),
      defaultRestSeconds: 90,
      createdAt: now,
      updatedAt: now,
    };
    // Push the draft into the builder store so the Plan tab reflects what's running.
    useWorkoutBuilder.setState({ draft });
    void startNewDraft; // silence unused if not invoked explicitly
    startActiveSession(draft);
    router.replace('/session/active');
  };

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{isActive ? 'Active program' : 'Template'}</Caption>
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

      {/* Hero */}
      <View className="px-5 pt-6 pb-3">
        <Caption>
          {program.author.toUpperCase()} · {program.level.toUpperCase()}
        </Caption>
        <Display className="mt-1">{program.name}</Display>
        <Body className="mt-3 text-muted-fg dark:text-d-muted-fg">{program.description}</Body>
        <View className="mt-4 flex-row flex-wrap gap-2">
          <Badge>{`${program.daysPerWeek} days / week`}</Badge>
          {program.goals.map((g) => (
            <Badge key={g}>{g}</Badge>
          ))}
          {program.equipment.slice(0, 3).map((eq) => (
            <Badge key={eq}>{EQUIPMENT_LABELS[eq]}</Badge>
          ))}
        </View>
      </View>

      <Rule weight="thick" />

      {/* Set active CTA */}
      <View className="px-5 py-5">
        {isActive ? (
          <Button
            variant="secondary"
            fullWidth
            hapticOnPress="medium"
            onPress={() => {
              haptic.medium();
              setActive(null);
            }}
          >
            Unset as active
          </Button>
        ) : (
          <Button
            variant="primary"
            fullWidth
            hapticOnPress="success"
            onPress={() => {
              haptic.success();
              setActive(program.id);
            }}
          >
            Set as active program
          </Button>
        )}
      </View>

      <Rule weight="thick" />

      {/* Workouts list */}
      <View className="px-5 py-5">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Workouts</Heading2>
          <NumMono className="text-muted-fg dark:text-d-muted-fg">{program.workouts.length}</NumMono>
        </View>

        {program.workouts.map((w, i) => (
          <Card key={w.id} variant="default" className="p-4 mb-3">
            <View className="flex-row items-baseline justify-between mb-2">
              <View className="flex-row items-baseline gap-2 flex-1">
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {String(i + 1).padStart(2, '0')}
                </NumMono>
                <Label>{w.dayLabel}</Label>
              </View>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">
                {w.exercises.length} ex
              </NumMono>
            </View>
            <Body className="text-muted-fg dark:text-d-muted-fg mb-3">{w.name}</Body>

            {/* Exercise preview list */}
            <View className="mb-4 gap-1.5">
              {w.exercises.slice(0, 5).map((ex, j) => {
                const def = getExercise(ex.exerciseRef);
                return (
                  <View key={`${ex.exerciseRef}-${j}`} className="flex-row items-baseline">
                    <NumMono className="text-muted-fg dark:text-d-muted-fg w-6">
                      {String(j + 1).padStart(2, '0')}
                    </NumMono>
                    <Body className="flex-1">{def?.name ?? ex.exerciseRef}</Body>
                    <NumMono>
                      {ex.sets} × {ex.reps}
                    </NumMono>
                  </View>
                );
              })}
              {w.exercises.length > 5 && (
                <BodySm className="text-muted-fg dark:text-d-muted-fg mt-1">
                  {`+ ${w.exercises.length - 5} more`}
                </BodySm>
              )}
            </View>

            <Button
              variant="primary"
              fullWidth
              hapticOnPress="heavy"
              onPress={() => startWorkoutSession(w.id)}
            >
              Start this workout ▸
            </Button>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
