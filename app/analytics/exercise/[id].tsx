import React, { useMemo } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
  StatBlock,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { LineChart } from '@/components/data';
import { useSession } from '@/lib/store/session';
import { useBody } from '@/lib/store/body';
import { useProfile } from '@/lib/store/profile';
import { useSettings } from '@/lib/settings';
import { formatWeight, kgToLb } from '@/lib/units';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { getExercise } from '@/lib/exerciseDb';
import {
  bestEstimated1RM,
  estimated1RM,
  prByRepBucket,
  topSetPerSession,
} from '@/lib/analytics/exercise';
import {
  deriveLevel,
  hasStandardsFor,
  STRENGTH_LEVEL_LABELS,
  STRENGTH_STANDARDS,
  type StrengthLevel,
} from '@/lib/analytics/standards';
import { EQUIPMENT_LABELS, MUSCLE_LABELS } from '@/lib/types';

const LEVEL_ORDER: StrengthLevel[] = [
  'untrained',
  'novice',
  'beginner',
  'intermediate',
  'advanced',
  'elite',
];

export default function ExerciseDashboardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);

  const history = useSession((s) => s.history);
  const profile = useProfile((s) => s.profile);
  const checkins = useBody((s) => s.checkins);

  const exercise = id ? getExercise(id) : undefined;

  // Most-recent bodyweight (for strength-standards comparison)
  const bodyweightKg = useMemo(() => {
    const dates = Object.keys(checkins).sort().reverse();
    for (const d of dates) {
      const c = checkins[d];
      if (c?.bodyweightKg !== undefined) return c.bodyweightKg;
    }
    return undefined;
  }, [checkins]);

  const topSets = useMemo(
    () => (id ? topSetPerSession(history, id) : []),
    [history, id],
  );
  const best1RM = useMemo(
    () => (id ? bestEstimated1RM(history, id) : undefined),
    [history, id],
  );
  const reppBuckets = useMemo(
    () => (id ? prByRepBucket(history, id) : []),
    [history, id],
  );

  // Estimated 1RM data series (one point per session), converted to the
  // user's preferred weight unit so the chart matches the y-label.
  const oneRmSeries = useMemo(
    () =>
      topSets
        .map((t) => {
          const oneRmKg = estimated1RM(t.set);
          return {
            x: t.sessionDate,
            y: weightUnit === 'lb' ? Math.round(kgToLb(oneRmKg) * 10) / 10 : oneRmKg,
            label: monthDay(t.sessionDate),
          };
        })
        .filter((p) => p.y > 0),
    [topSets, weightUnit],
  );

  // Strength-standards comparison (if available)
  const strengthLevel: StrengthLevel | undefined = useMemo(() => {
    if (!id || !exercise || !bodyweightKg) return undefined;
    if (!hasStandardsFor(id)) return undefined;
    const gender = profile.gender === 'female' ? 'female' : 'male';
    if (!best1RM) return undefined;
    return deriveLevel(best1RM.value, bodyweightKg, id, gender);
  }, [id, exercise, bodyweightKg, profile.gender, best1RM]);

  if (!exercise) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Exercise</Caption>
          <Pressable
            onPress={() => router.back()}
            android_ripple={null}
            accessibilityLabel="Close"
            className="p-1"
          >
            <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
          </Pressable>
        </View>
        <Rule />
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Not found</Heading2>
          <BodySm className="text-center">That exercise doesn't exist in the library.</BodySm>
          <View className="mt-6 w-full max-w-[280px]">
            <Button variant="primary" fullWidth onPress={() => router.back()}>
              Back
            </Button>
          </View>
        </View>
      </Screen>
    );
  }

  const totalSets = useMemo(() => {
    let n = 0;
    for (const s of history) {
      for (const ex of s.loggedExercises) {
        if (ex.exerciseRef === id) n += ex.sets.length;
      }
    }
    return n;
  }, [history, id]);

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Exercise · Dashboard</Caption>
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
        {/* Hero */}
        <View className="px-5 pt-6 pb-3">
          <Caption>
            {exercise.force.toUpperCase()} · {exercise.mechanic.toUpperCase()} ·{' '}
            {exercise.level.toUpperCase()}
          </Caption>
          <Display className="mt-1">{exercise.name}</Display>
          <View className="mt-3 flex-row flex-wrap gap-2">
            {exercise.primaryMuscles.slice(0, 2).map((m) => (
              <Badge key={m}>{MUSCLE_LABELS[m]}</Badge>
            ))}
            {exercise.equipment.slice(0, 2).map((eq) => (
              <Badge key={eq}>{EQUIPMENT_LABELS[eq]}</Badge>
            ))}
          </View>
        </View>

        <Rule weight="thick" />

        {/* Empty state */}
        {topSets.length === 0 ? (
          <View className="px-5 py-12 items-center">
            <Heading2 className="mb-2">No history yet</Heading2>
            <BodySm className="text-center max-w-[280px]">
              Log a session with this exercise to start seeing your estimated 1RM, PRs, and
              strength-standard position here.
            </BodySm>
          </View>
        ) : (
          <>
            {/* Best estimated 1RM */}
            {best1RM && (
              <View className="px-5 py-6">
                <StatBlock
                  label="Best estimated 1RM"
                  value={formatWeight(best1RM.value, weightUnit, { withUnit: false })}
                  unit={weightUnit}
                  delta={`${best1RM.set.reps} × ${formatWeight(best1RM.set.weightKg, weightUnit)}`}
                  context={`on ${monthDay(best1RM.achievedAt)}`}
                />
              </View>
            )}

            <Rule />

            {/* 1RM line chart */}
            <View className="px-5 py-6">
              <View className="flex-row items-baseline justify-between mb-3">
                <Heading2>{`Estimated 1RM (${weightUnit})`}</Heading2>
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {oneRmSeries.length} sessions
                </NumMono>
              </View>
              <LineChart
                data={oneRmSeries}
                width={320}
                height={180}
                yLabel={weightUnit}
              />
              <BodySm className="mt-2 text-muted-fg dark:text-d-muted-fg">
                Per-session top set, Epley formula (weight × (1 + reps/30)). Marker at the
                right is the most recent.
              </BodySm>
            </View>

            <Rule />

            {/* Strength standards */}
            {strengthLevel && best1RM && bodyweightKg && hasStandardsFor(id ?? '') && (
              <>
                <View className="px-5 py-6">
                  <Heading2 className="mb-3">Strength standards</Heading2>
                  <View className="flex-row items-baseline justify-between mb-2">
                    <Caption>Your level</Caption>
                    <Badge variant="accent">
                      {STRENGTH_LEVEL_LABELS[strengthLevel]}
                    </Badge>
                  </View>
                  <NumMono className="text-muted-fg dark:text-d-muted-fg mb-3">
                    {`${(best1RM.value / bodyweightKg).toFixed(2)} × bodyweight`}
                  </NumMono>
                  <StandardsBar
                    exerciseRef={id ?? ''}
                    gender={profile.gender === 'female' ? 'female' : 'male'}
                    userLevel={strengthLevel}
                  />
                  <BodySm className="mt-3 text-muted-fg dark:text-d-muted-fg">
                    Compared against open population averages. Treat as ballpark — the data
                    spans novice through elite barbell lifters.
                  </BodySm>
                </View>
                <Rule />
              </>
            )}

            {/* PRs per rep bucket */}
            {reppBuckets.length > 0 && (
              <View className="px-5 py-6">
                <Heading2 className="mb-3">PRs by rep range</Heading2>
                {reppBuckets.map((pr) => (
                  <View key={pr.reps} className="flex-row items-baseline py-2">
                    <Badge className="mr-3">{`${pr.reps}RM`}</Badge>
                    <NumMono className="flex-1">
                      {formatWeight(pr.weightKg, weightUnit)}
                    </NumMono>
                    <NumMono className="text-muted-fg dark:text-d-muted-fg">
                      {monthDay(pr.achievedAt)}
                    </NumMono>
                  </View>
                ))}
              </View>
            )}

            <Rule />

            {/* Total sets */}
            <View className="px-5 py-6">
              <View className="flex-row items-baseline justify-between">
                <Heading2>All-time sets</Heading2>
                <NumMono>{totalSets}</NumMono>
              </View>
              <BodySm className="mt-2 text-muted-fg dark:text-d-muted-fg">
                Across {history.filter((s) => s.loggedExercises.some((e) => e.exerciseRef === id)).length}{' '}
                sessions.
              </BodySm>
            </View>

            <Rule weight="thick" />

            {/* Coaching cue */}
            {exercise.notes && (
              <View className="px-5 py-6">
                <Label className="mb-2">Cue</Label>
                <Body>{exercise.notes}</Body>
              </View>
            )}
          </>
        )}

        <View className="px-5 py-6 gap-3">
          <Button
            variant="secondary"
            fullWidth
            onPress={() => router.push((`/library/${id}` as never))}
          >
            Open in library
          </Button>
          <Button variant="ghost" fullWidth onPress={() => router.back()}>
            Back
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}

function StandardsBar({
  exerciseRef,
  gender,
  userLevel,
}: {
  exerciseRef: string;
  gender: 'male' | 'female';
  userLevel: StrengthLevel;
}) {
  const colors = useColors();
  const std = STRENGTH_STANDARDS[exerciseRef]?.[gender];
  if (!std) return null;

  // 5 cells corresponding to novice / beginner / intermediate / advanced / elite
  // The user's tier highlights with the accent color; lower tiers fill ink-grey;
  // higher tiers stay surface.
  const tiers: StrengthLevel[] = ['novice', 'beginner', 'intermediate', 'advanced', 'elite'];
  const userIdx = LEVEL_ORDER.indexOf(userLevel);

  return (
    <View>
      <View className="flex-row border-2 border-fg dark:border-d-fg">
        {tiers.map((t, i) => {
          const tierIdx = LEVEL_ORDER.indexOf(t);
          const isUser = t === userLevel;
          const isBelow = tierIdx < userIdx;
          const isLast = i === tiers.length - 1;
          return (
            <View
              key={t}
              className={`flex-1 h-10 items-center justify-center ${
                !isLast ? 'border-r-2 border-fg dark:border-d-fg' : ''
              }`}
              style={{
                backgroundColor: isUser
                  ? colors.accent
                  : isBelow
                    ? colors.mutedFg
                    : colors.surface,
              }}
            >
              <Label
                className={
                  isUser
                    ? 'text-accent-fg dark:text-d-accent-fg'
                    : isBelow
                      ? 'text-bg dark:text-d-bg'
                      : 'text-fg dark:text-d-fg'
                }
              >
                {t[0]?.toUpperCase()}
              </Label>
            </View>
          );
        })}
      </View>
      <View className="flex-row justify-between mt-2">
        {tiers.map((t) => (
          <Caption key={t} className="text-muted-fg dark:text-d-muted-fg" style={{ width: '20%', textAlign: 'center' }}>
            {STRENGTH_LEVEL_LABELS[t].slice(0, 4).toUpperCase()}
          </Caption>
        ))}
      </View>
    </View>
  );
}

function monthDay(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}
