import React, { useEffect } from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Display,
  Heading2,
  BodySm,
  Label,
  NumMono,
  Rule,
  Button,
  Card,
  Badge,
  EmptyState,
  Icon,
} from '@/components/ui';
import { CloseBrut, GridBrut } from '@/components/ui/icons/BrutalistIcons';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { useSession } from '@/lib/store/session';
import { getExercise } from '@/lib/exerciseDb';
import { getProgramById, getProgramWorkout } from '@/lib/repo/library';
import { EQUIPMENT_LABELS, MUSCLE_LABELS } from '@/lib/types';
import { useColors } from '@/design/theme';
import { useSettings } from '@/lib/settings';
import { formatWeight } from '@/lib/units';
import { haptic } from '@/lib/haptics';

export default function WorkoutBuilderScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);
  const params = useLocalSearchParams<{ programId?: string; workoutId?: string }>();

  const draft = useWorkoutBuilder((s) => s.draft);
  const startNew = useWorkoutBuilder((s) => s.startNew);
  const loadFromProgramWorkout = useWorkoutBuilder((s) => s.loadFromProgramWorkout);
  const clear = useWorkoutBuilder((s) => s.clear);
  const removeExercise = useWorkoutBuilder((s) => s.removeExercise);
  const startSession = useSession((s) => s.start);

  // When entered with /builder?programId=X&workoutId=Y from Train's "Start
  // workout" CTA, materialize the program's workout as the draft so the
  // user sees the actual exercises instead of "No exercises yet". Re-runs
  // of this effect (caused by the resulting setState) are short-circuited
  // by the sourceProgramId/sourceWorkoutId match — so an existing user
  // edit isn't blown away on re-mount of the same route.
  useEffect(() => {
    if (!params.programId || !params.workoutId) return;
    if (
      draft?.sourceProgramId === params.programId &&
      draft?.sourceWorkoutId === params.workoutId
    ) {
      return;
    }
    const program = getProgramById(params.programId);
    const workout = getProgramWorkout(params.programId, params.workoutId);
    if (!program || !workout) return;
    loadFromProgramWorkout(workout, program.id, program.name);
  }, [params.programId, params.workoutId, draft, loadFromProgramWorkout]);

  // First-time entry (and no programId/workoutId params) shows the prompt
  // so the user can opt-in to start a fresh custom draft.
  if (!draft) {
    if (params.programId && params.workoutId) {
      // The useEffect above is about to populate the draft on the next tick.
      // Render nothing rather than briefly flashing the FirstRunPrompt.
      return <Screen scroll={false}><Rule weight="thick" /></Screen>;
    }
    return <FirstRunPrompt onStart={() => startNew()} onCancel={() => router.back()} />;
  }

  return (
    <Screen>
      {/* Top bar */}
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Workout builder</Caption>
        <Pressable
          onPress={() => {
            haptic.light();
            router.back();
          }}
          android_ripple={null}
          accessibilityLabel="Close builder"
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />

      {/* Title + meta */}
      <View className="px-5 pt-6 pb-3">
        <Caption>Draft</Caption>
        <Display className="mt-1">{draft.name}</Display>
        <BodySm className="mt-2">
          {draft.exercises.length} {draft.exercises.length === 1 ? 'exercise' : 'exercises'} ·
          rest {draft.defaultRestSeconds}s default
        </BodySm>
      </View>

      <Rule weight="thick" />

      {/* Exercise list */}
      {draft.exercises.length === 0 ? (
        <EmptyState
          icon={GridBrut}
          title="No exercises yet"
          body="Add lifts from the library to build today's session. You can configure sets and load during the workout."
          action={{
            label: 'Add exercise',
            onPress: () => router.push('/library?selectFor=builder'),
          }}
        />
      ) : (
        <View className="px-5 py-4">
          <View className="flex-row items-baseline justify-between mb-3">
            <Heading2>Lifts</Heading2>
            <NumMono className="text-muted-fg dark:text-d-muted-fg">
              {draft.exercises.length}
            </NumMono>
          </View>

          {draft.exercises.map((dex, i) => {
            const ex = getExercise(dex.exerciseRef);
            const totalReps = dex.sets.reduce((sum, s) => sum + s.reps, 0);
            return (
              <View key={`${dex.exerciseRef}-${i}`}>
                <Card variant="default" className="mb-3 p-4">
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-start flex-1">
                      <NumMono className="text-muted-fg dark:text-d-muted-fg w-8 mt-0.5">
                        {String(i + 1).padStart(2, '0')}
                      </NumMono>
                      <View className="flex-1">
                        <Label>{ex?.name ?? dex.exerciseRef}</Label>
                        <View className="flex-row flex-wrap gap-1.5 mt-2">
                          {ex?.equipment.slice(0, 2).map((eq) => (
                            <Badge key={eq}>{EQUIPMENT_LABELS[eq]}</Badge>
                          ))}
                          {ex?.primaryMuscles[0] && (
                            <Badge>{MUSCLE_LABELS[ex.primaryMuscles[0]]}</Badge>
                          )}
                        </View>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => {
                        haptic.medium();
                        removeExercise(i);
                      }}
                      android_ripple={null}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${ex?.name ?? 'exercise'}`}
                      className="p-1"
                    >
                      <Icon icon={Trash2} size={18} color={colors.destructive} />
                    </Pressable>
                  </View>

                  {/* Sets summary row */}
                  <View className="mt-3 pt-3 border-t border-fg/30 dark:border-d-fg/30 flex-row justify-between">
                    <View>
                      <Caption className="mb-1">Sets</Caption>
                      <NumMono>
                        {dex.sets.length} × {dex.sets[0]?.reps ?? 0}
                      </NumMono>
                    </View>
                    <View>
                      <Caption className="mb-1">Total reps</Caption>
                      <NumMono>{totalReps}</NumMono>
                    </View>
                    <View>
                      <Caption className="mb-1">Load</Caption>
                      <NumMono>
                        {dex.sets[0]?.weightKg
                          ? formatWeight(dex.sets[0].weightKg, weightUnit)
                          : '—'}
                      </NumMono>
                    </View>
                  </View>
                </Card>
              </View>
            );
          })}

          <Pressable
            onPress={() => {
              haptic.light();
              router.push('/library?selectFor=builder');
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel="Add another exercise"
            className="mt-2 mb-4 h-14 border-2 border-dashed border-fg dark:border-d-fg items-center justify-center flex-row"
          >
            <Icon icon={Plus} size={18} color={colors.fg} />
            <Label className="ml-2">Add exercise</Label>
          </Pressable>
        </View>
      )}

      <Rule weight="thick" />

      {/* Actions */}
      <View className="px-5 py-6 gap-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={draft.exercises.length === 0}
          hapticOnPress="heavy"
          onPress={() => {
            haptic.heavy();
            startSession(draft);
            router.push('/session/active');
          }}
        >
          {draft.exercises.length === 0 ? 'Add exercises to start' : 'Start session ▸'}
        </Button>
        <Button
          variant="ghost"
          fullWidth
          hapticOnPress="medium"
          onPress={() => {
            haptic.medium();
            clear();
            router.back();
          }}
        >
          Discard draft
        </Button>
      </View>
    </Screen>
  );
}

function FirstRunPrompt({ onStart, onCancel }: { onStart: () => void; onCancel: () => void }) {
  const colors = useColors();
  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Workout builder</Caption>
        <Pressable
          onPress={onCancel}
          android_ripple={null}
          accessibilityLabel="Close"
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />
      <EmptyState
        icon={GridBrut}
        title="Start a new workout"
        body="Pick exercises from the library and configure sets. You can save it as a session draft."
        action={{ label: 'Start a draft', onPress: onStart }}
      />
    </Screen>
  );
}
