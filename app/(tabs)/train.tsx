import React, { useMemo } from 'react';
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
  IconActionChip,
  Label,
  ListItem,
  NumMono,
  Rule,
  StatBlock,
} from '@/components/ui';
import { DumbbellBrut, GridBrut, PulseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useSession } from '@/lib/store/session';
import { useSettings } from '@/lib/settings';
import { kgToLb } from '@/lib/units';
import { getAllExercises, getProgramById } from '@/lib/repo/library';
import { usePrograms } from '@/lib/store/programs';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { getExercise } from '@/lib/exerciseDb';
import { haptic } from '@/lib/haptics';
import { weeklyMuscleSetsHistory } from '@/lib/analytics/exercise';
import { VOLUME_LANDMARKS } from '@/lib/analytics/standards';
import { MUSCLE_LABELS, type MuscleGroup } from '@/lib/types';

/**
 * Train tab — home for the app.
 *
 * Renders, in order of importance:
 *   1. Active session resume (if any)
 *   2. Deload suggestion (if MRV exceeded 3 weeks)
 *   3. Active program "Start workout" CTA (if program active and no session)
 *   4. Custom workout draft (if any)
 *   5. Empty state CTAs (plan / cardio)
 *   6. Week summary + recent sessions feed
 *   7. Library shortcut
 *
 * Plan tab content was folded in here so the home tab is dense and useful.
 */
export default function TrainScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const history = useSession((s) => s.history);
  const weightUnit = useSettings((s) => s.units.weight);
  const activeProgramId = usePrograms((s) => s.activeProgramId);
  const draft = useWorkoutBuilder((s) => s.draft);

  const activeProgram = useMemo(
    () => (activeProgramId ? getProgramById(activeProgramId) : undefined),
    [activeProgramId],
  );

  // Pick the next workout from the active program — simple cycle by
  // matching session workoutName against program workouts so the user
  // rotates through the split.
  const nextWorkout = useMemo(() => {
    if (!activeProgram || activeProgram.workouts.length === 0) return undefined;
    const workoutNames = new Set(activeProgram.workouts.map((w) => w.name));
    const sessionsForProgram = history.filter((s) => workoutNames.has(s.workoutName)).length;
    const idx = sessionsForProgram % activeProgram.workouts.length;
    return activeProgram.workouts[idx];
  }, [activeProgram, history]);

  const summary = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = history.filter((s) => s.completedAt >= weekAgo);
    const volumeKg = recent.reduce((sum, s) => sum + s.totalVolumeKg, 0);
    const volumeDisplay = weightUnit === 'lb' ? kgToLb(volumeKg) : volumeKg;
    return {
      sessionsThisWeek: recent.length,
      volumeThisWeek: Math.round(volumeDisplay),
    };
  }, [history, weightUnit]);

  const overtrainedMuscles = useMemo<MuscleGroup[]>(() => {
    if (history.length < 8) return [];
    const all = getAllExercises();
    const primary: Record<string, string[]> = {};
    const secondary: Record<string, string[]> = {};
    for (const ex of all) {
      primary[ex.id] = ex.primaryMuscles;
      secondary[ex.id] = ex.secondaryMuscles;
    }
    const weeks = weeklyMuscleSetsHistory(history, primary, secondary, 3);
    if (weeks.length < 3) return [];
    const result: MuscleGroup[] = [];
    for (const muscle of Object.keys(VOLUME_LANDMARKS) as MuscleGroup[]) {
      const landmark = VOLUME_LANDMARKS[muscle];
      if (!landmark) continue;
      const exceeded = weeks.every((w) => (w[muscle] ?? 0) > landmark.mrv);
      if (exceeded) result.push(muscle);
    }
    return result;
  }, [history]);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Today</Caption>
        <NumMono className="text-muted-fg dark:text-d-muted-fg">
          {weekdayLabel(new Date())}
        </NumMono>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Train.</Display>
        <BodySm className="mt-2">
          {active
            ? 'Session in progress — pick up where you left off.'
            : activeProgram
              ? `Active program: ${activeProgram.name}.`
              : history.length === 0
                ? 'Pick a program or build a workout to get started.'
                : 'Resume from a draft or start a fresh workout.'}
        </BodySm>
      </View>

      <Rule weight="thick" />

      {/* Deload suggestion — fires when MRV exceeded 3 weeks running */}
      {overtrainedMuscles.length > 0 && !active && (
        <>
          <View className="px-5 py-5">
            <Pressable
              onPress={() => {
                haptic.light();
                router.push('/coach/plateau' as never);
              }}
              android_ripple={null}
              accessibilityRole="button"
              accessibilityLabel="Open plateau check for deload guidance"
            >
              <Card variant="default" className="p-4">
                <View className="flex-row items-baseline justify-between mb-1">
                  <Caption className="text-accent">CONSIDER A DELOAD</Caption>
                  <Label>▸</Label>
                </View>
                <BodySm className="mb-2">
                  {`Weekly sets for ${overtrainedMuscles
                    .slice(0, 3)
                    .map((m) => MUSCLE_LABELS[m])
                    .join(', ')}${
                    overtrainedMuscles.length > 3 ? ` + ${overtrainedMuscles.length - 3} more` : ''
                  } have been over RP's max recoverable volume for 3 weeks running.`}
                </BodySm>
                <Caption className="text-muted-fg dark:text-d-muted-fg">
                  Tap to open the Plateau check for a tailored prescription.
                </Caption>
              </Card>
            </Pressable>
          </View>
          <Rule />
        </>
      )}

      {/* Active session — highest-priority CTA */}
      {active ? (
        <View className="px-5 py-6">
          <Pressable
            onPress={() => {
              haptic.light();
              router.push('/session/active');
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel={`Resume ${active.workoutName}`}
          >
            <Card variant="default" className="p-4">
              <View className="flex-row items-baseline justify-between">
                <Caption className="text-accent dark:text-d-accent">In progress</Caption>
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  Exercise {active.currentExerciseIndex + 1}/
                  {active.plannedExercises.length}
                </NumMono>
              </View>
              <Label className="mt-1">{active.workoutName}</Label>

              <View className="mt-3 flex-row flex-wrap gap-2">
                {active.plannedExercises.slice(0, 3).map((p, i) => {
                  const ex = getExercise(p.exerciseRef);
                  const completed =
                    active.loggedExercises[i]?.completed ?? false;
                  return (
                    <Badge
                      key={`${p.exerciseRef}-${i}`}
                      variant={completed ? 'success' : 'default'}
                    >
                      {ex?.name ?? p.exerciseRef}
                    </Badge>
                  );
                })}
                {active.plannedExercises.length > 3 && (
                  <Badge>
                    {`+${active.plannedExercises.length - 3} more`}
                  </Badge>
                )}
              </View>

              <View className="mt-3 pt-3 border-t border-fg/30 dark:border-d-fg/30 flex-row justify-between">
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  started {timeAgoShort(active.startedAt)}
                </NumMono>
                <Label className="text-fg dark:text-d-fg">Resume ▸</Label>
              </View>
            </Card>
          </Pressable>
        </View>
      ) : activeProgram && nextWorkout ? (
        // Active program — surface "Start [next workout]" as the primary CTA
        <View className="px-5 py-6">
          <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">UP NEXT</Caption>
          <Card variant="default" className="p-4 mb-3">
            <View className="flex-row items-baseline justify-between mb-1">
              <Label>{nextWorkout.name}</Label>
              <Badge>{nextWorkout.dayLabel}</Badge>
            </View>
            <BodySm className="text-muted-fg dark:text-d-muted-fg mb-3">
              {`${nextWorkout.exercises.length} exercises · part of ${activeProgram.name}`}
            </BodySm>
            <View className="flex-row flex-wrap gap-2">
              {nextWorkout.exercises.slice(0, 4).map((pex, i) => {
                const ex = getExercise(pex.exerciseRef);
                return (
                  <Badge key={`${pex.exerciseRef}-${i}`}>
                    {ex?.name ?? pex.exerciseRef}
                  </Badge>
                );
              })}
              {nextWorkout.exercises.length > 4 && (
                <Badge>{`+${nextWorkout.exercises.length - 4} more`}</Badge>
              )}
            </View>
          </Card>
          <View className="gap-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              hapticOnPress="heavy"
              onPress={() => {
                router.push(
                  (`/builder?programId=${activeProgram.id}&workoutId=${nextWorkout.id}` as never),
                );
              }}
            >
              Start workout
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onPress={() => {
                router.push((`/programs/${activeProgram.id}` as never));
              }}
            >
              View program
            </Button>
          </View>
        </View>
      ) : history.length === 0 ? (
        <EmptyState
          icon={GridBrut}
          title="Pick a quick start below"
          body="Browse battle-tested templates, build a one-off workout, or log a cardio session — whatever you're doing today."
        />
      ) : null}

      {/* Only render the divider when something appeared above — otherwise
          we get two adjacent thick rules (page header + this) which read
          as a doubled bar instead of a section break. */}
      {(active || (activeProgram && nextWorkout) || history.length === 0) && (
        <Rule weight="thick" />
      )}

      {/* Custom workout draft */}
      {draft && draft.exercises.length > 0 && !active && (
        <>
          <View className="px-5 py-6">
            <View className="flex-row items-baseline justify-between mb-3">
              <Heading2>Custom workout draft</Heading2>
              <Caption className="text-muted-fg dark:text-d-muted-fg">
                {`${draft.exercises.length} exercises`}
              </Caption>
            </View>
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
          </View>
          <Rule />
        </>
      )}

      {/* Week summary */}
      {history.length > 0 && (
        <>
          <View className="px-5 py-6">
            <Heading2 className="mb-4">This week</Heading2>
            <View className="flex-row gap-4">
              <View className="flex-1">
                <StatBlock
                  label="Sessions"
                  value={String(summary.sessionsThisWeek)}
                  size="l"
                />
              </View>
              <View className="flex-1">
                <StatBlock
                  label={`Volume (${weightUnit})`}
                  value={summary.volumeThisWeek.toLocaleString()}
                  size="l"
                />
              </View>
            </View>
          </View>

          <Rule />

          {/* Recent sessions feed */}
          <View className="px-5 py-6">
            <View className="flex-row items-baseline justify-between mb-3">
              <Heading2>Recent</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">
                {history.length}
              </NumMono>
            </View>
            {history.slice(0, 5).map((s, i) => (
              <ListItem
                key={s.id}
                index={String(i + 1).padStart(2, '0')}
                title={s.workoutName}
                badge={s.prCount > 0 ? <Badge variant="accent">{`${s.prCount} PR`}</Badge> : undefined}
                meta={shortDate(s.startedAt)}
                metaSecondary={`${Math.round(weightUnit === 'lb' ? kgToLb(s.totalVolumeKg) : s.totalVolumeKg).toLocaleString()} ${weightUnit}`}
                noRule={i === Math.min(5, history.length) - 1}
              />
            ))}
            {history.length === 0 && (
              <Body className="text-muted-fg dark:text-d-muted-fg">
                Sessions you complete will appear here.
              </Body>
            )}
          </View>

          <Rule />
        </>
      )}

      {/* Quick start — always visible. Three high-frequency entries
          (Programs / Custom / Cardio) replace the prior empty-hand button
          stack AND the conditional Programs section. Single source of
          "where do I start?" actions, reachable regardless of whether the
          user has an active program, an active session, or neither.
          (Fixes: Log cardio was previously only reachable when no active
          program — making cardio a second-class citizen of the home tab.) */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Quick start</Heading2>
        <View className="flex-row gap-3">
          <IconActionChip
            icon={DumbbellBrut}
            label="Programs"
            accessibilityLabel="Browse training programs"
            onPress={() => router.push('/programs')}
          />
          <IconActionChip
            icon={GridBrut}
            label="Custom"
            accessibilityLabel="Build a custom workout"
            onPress={() => router.push('/builder')}
          />
          <IconActionChip
            icon={PulseBrut}
            label="Cardio"
            accessibilityLabel="Log a cardio session"
            onPress={() => router.push('/cardio' as never)}
          />
        </View>
      </View>

      <Rule />

      {/* Library shortcut */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Exercise library</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-3">
          Search exercises by name, browse by equipment, see muscle activation.
        </Body>
        <Button variant="secondary" fullWidth onPress={() => router.push('/library')}>
          Open library ▸
        </Button>
      </View>
    </Screen>
  );
}

function weekdayLabel(d: Date) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
}

function timeAgoShort(ts: number): string {
  const diffMin = Math.round((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (h < 24) return `${h}h ${m}m ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function shortDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}
