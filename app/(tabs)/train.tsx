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
  Label,
  ListItem,
  NumMono,
  Rule,
  StatBlock,
} from '@/components/ui';
import { GridBrut } from '@/components/ui/icons/BrutalistIcons';
import { useSession } from '@/lib/store/session';
import { useSettings } from '@/lib/settings';
import { getAllExercises } from '@/lib/repo/library';
import { getExercise } from '@/lib/exerciseDb';
import { haptic } from '@/lib/haptics';
import { weeklyMuscleSetsHistory } from '@/lib/analytics/exercise';
import { VOLUME_LANDMARKS } from '@/lib/analytics/standards';
import { MUSCLE_LABELS, type MuscleGroup } from '@/lib/types';

export default function TrainScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const history = useSession((s) => s.history);
  const weightUnit = useSettings((s) => s.units.weight);

  // Today summary: count of sessions in the last 7 days + 7-day volume.
  const summary = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = history.filter((s) => s.completedAt >= weekAgo);
    const volume = recent.reduce((sum, s) => sum + s.totalVolumeKg, 0);
    return {
      sessionsThisWeek: recent.length,
      volumeThisWeek: Math.round(volume),
      lastSession: history[0],
    };
  }, [history]);

  // Detect muscles that have exceeded RP MRV for 3 consecutive weeks —
  // surfaces a deload suggestion when present.
  const overtrainedMuscles = useMemo<MuscleGroup[]>(() => {
    if (history.length < 8) return []; // not enough data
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
            : history.length === 0
              ? 'Build a workout and start your first session.'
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

      {/* Active session — surface a clear resume affordance */}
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
      ) : history.length === 0 ? (
        <EmptyState
          icon={GridBrut}
          title="No sessions yet"
          body="Build your first workout in Plan, then come back here to start training."
          action={{ label: 'Plan a workout', onPress: () => router.push('/builder') }}
        />
      ) : (
        <View className="px-5 py-6 gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.push('/builder')}
          >
            Plan a new workout
          </Button>
          <Button variant="secondary" fullWidth onPress={() => router.push('/cardio' as never)}>
            Log cardio
          </Button>
          <Button variant="secondary" fullWidth onPress={() => router.push('/tools' as never)}>
            Tools · timers · calculators
          </Button>
        </View>
      )}

      <Rule weight="thick" />

      {/* Week summary (visible once any history exists) */}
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
                metaSecondary={`${Math.round(s.totalVolumeKg)} ${weightUnit}`}
                noRule={i === Math.min(5, history.length) - 1}
              />
            ))}
            {history.length === 0 && (
              <Body className="text-muted-fg dark:text-d-muted-fg">
                Sessions you complete will appear here.
              </Body>
            )}
          </View>
        </>
      )}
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
