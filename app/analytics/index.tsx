import React, { useMemo } from 'react';
import { View, Pressable } from 'react-native';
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
import { CalendarHeatmap, BarChart } from '@/components/data';
import { useSession } from '@/lib/store/session';
import { useSettings } from '@/lib/settings';
import { formatWeight, kgToLb } from '@/lib/units';
import { useColors } from '@/design/theme';
import {
  derivePrs,
  dailyVolumeMap,
  weeklyVolume,
  volumeByMuscle,
  PR_REP_BUCKETS,
} from '@/lib/analytics';
import { allExercises, getExercise } from '@/lib/exerciseDb';
import { weeklyMuscleSets } from '@/lib/analytics/exercise';
import {
  VOLUME_LANDMARKS,
  VOLUME_BAND_LABELS,
  deriveVolumeBand,
} from '@/lib/analytics/standards';
import { MUSCLE_LABELS, type MuscleGroup } from '@/lib/types';
import { haptic } from '@/lib/haptics';

export default function AnalyticsScreen() {
  const router = useRouter();
  const colors = useColors();
  const history = useSession((s) => s.history);
  const weightUnit = useSettings((s) => s.units.weight);

  const heatmapData = useMemo(() => dailyVolumeMap(history), [history]);
  const weekly = useMemo(() => weeklyVolume(history, 12), [history]);
  const muscleVol = useMemo(() => volumeByMuscle(history).slice(0, 8), [history]);
  const prs = useMemo(() => derivePrs(history), [history]);

  // Per-muscle weekly sets — used for the MEV/MAV/MRV section.
  const weeklySets = useMemo(() => {
    const all = allExercises();
    const primaryByExercise: Record<string, string[]> = {};
    const secondaryByExercise: Record<string, string[]> = {};
    for (const ex of all) {
      primaryByExercise[ex.id] = ex.primaryMuscles;
      secondaryByExercise[ex.id] = ex.secondaryMuscles;
    }
    return weeklyMuscleSets(history, primaryByExercise, secondaryByExercise);
  }, [history]);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Analytics · History</Caption>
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
        <Display>Stats.</Display>
        <BodySm className="mt-2">
          {`${history.length} session${history.length === 1 ? '' : 's'} on record.`}
        </BodySm>
      </View>

      <Rule weight="thick" />

      {history.length === 0 ? (
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">No data yet</Heading2>
          <BodySm className="text-center max-w-[280px]">
            Complete a session to start populating PRs, volume charts, and the calendar heatmap.
          </BodySm>
        </View>
      ) : (
        <>
          {/* Calendar heatmap */}
          <View className="px-5 py-6">
            <View className="flex-row items-baseline justify-between mb-3">
              <Heading2>Calendar · 12 weeks</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">
                {Object.keys(heatmapData).length} active days
              </NumMono>
            </View>
            <CalendarHeatmap data={heatmapData} weeks={12} />
          </View>

          <Rule />

          {/* Weekly volume */}
          <View className="px-5 py-6">
            <Heading2 className="mb-3">{`Weekly volume (${weightUnit})`}</Heading2>
            <BarChart
              bars={weekly.map((w) => ({
                label: w.weekLabel,
                value: weightUnit === 'lb' ? kgToLb(w.volumeKg) : w.volumeKg,
                meta: weightUnit,
              }))}
            />
          </View>

          <Rule />

          {/* Volume by muscle */}
          {muscleVol.length > 0 && (
            <>
              <View className="px-5 py-6">
                <Heading2 className="mb-3">Volume by muscle</Heading2>
                <BarChart
                  bars={muscleVol.map((m) => ({
                    label: MUSCLE_LABELS[m.muscle],
                    value: weightUnit === 'lb' ? kgToLb(m.volumeKg) : m.volumeKg,
                    meta: weightUnit,
                  }))}
                />
              </View>
              <Rule />
            </>
          )}

          {/* Volume vs RP landmarks */}
          {Object.keys(weeklySets).length > 0 && (
            <>
              <View className="px-5 py-6">
                <Heading2 className="mb-2">Weekly sets vs RP landmarks</Heading2>
                <BodySm className="mb-4 text-muted-fg dark:text-d-muted-fg">
                  Renaissance Periodization volume landmarks. MEV = minimum effective volume,
                  MAV = peak adaptive volume, MRV = max recoverable volume. Primary muscle = 1 set,
                  secondary = 0.5.
                </BodySm>
                {(Object.entries(weeklySets) as Array<[MuscleGroup, number]>)
                  .filter(([m]) => VOLUME_LANDMARKS[m])
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 12)
                  .map(([muscle, sets]) => {
                    const lm = VOLUME_LANDMARKS[muscle];
                    if (!lm) return null;
                    const band = deriveVolumeBand(sets, lm);
                    return (
                      <VolumeRow
                        key={muscle}
                        label={MUSCLE_LABELS[muscle]}
                        sets={sets}
                        landmark={lm}
                        band={band}
                      />
                    );
                  })}
              </View>
              <Rule />
            </>
          )}

          {/* PR list */}
          {prs.length > 0 && (
            <View className="px-5 py-6">
              <View className="flex-row items-baseline justify-between mb-3">
                <Heading2>Personal records</Heading2>
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {prs.length}
                </NumMono>
              </View>
              <BodySm className="mb-4 text-muted-fg dark:text-d-muted-fg">
                {`Best set per rep-bucket [${PR_REP_BUCKETS.join(', ')}]. Tap a row for the per-exercise dashboard.`}
              </BodySm>
              {prs.slice(0, 20).map((pr, i) => {
                const ex = getExercise(pr.exerciseRef);
                return (
                  <Pressable
                    key={`${pr.exerciseRef}-${pr.reps}-${i}`}
                    onPress={() => {
                      haptic.light();
                      router.push((`/analytics/exercise/${pr.exerciseRef}` as never));
                    }}
                    android_ripple={null}
                    accessibilityRole="button"
                  >
                    <Card variant="default" className="p-3 mb-2">
                      <View className="flex-row items-baseline justify-between">
                        <View className="flex-row items-baseline gap-2 flex-1">
                          <NumMono className="text-muted-fg dark:text-d-muted-fg w-8">
                            {String(i + 1).padStart(2, '0')}
                          </NumMono>
                          <Label className="flex-1">{ex?.name ?? pr.exerciseRef}</Label>
                        </View>
                        <Badge variant="accent">{`${pr.reps}RM`}</Badge>
                      </View>
                      <View className="flex-row items-baseline justify-between mt-2 pt-2 border-t-2 border-fg/30 dark:border-d-fg/30">
                        <NumMono>{`${formatWeight(pr.weightKg, weightUnit)} × ${pr.reps}`}</NumMono>
                        <NumMono className="text-muted-fg dark:text-d-muted-fg">
                          {shortDate(pr.achievedAt)}
                        </NumMono>
                      </View>
                    </Card>
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

/** A single per-muscle row showing weekly sets against the MEV/MAV/MRV scale. */
function VolumeRow({
  label,
  sets,
  landmark,
  band,
}: {
  label: string;
  sets: number;
  landmark: { mev: number; mav: number; mrv: number };
  band: ReturnType<typeof deriveVolumeBand>;
}) {
  const colors = useColors();
  const max = landmark.mrv;
  const pct = Math.min(1, sets / max);

  // Marker positions on the bar
  const mevPct = landmark.mev / max;
  const mavPct = landmark.mav / max;

  const bandColor =
    band === 'optimal'
      ? colors.success
      : band === 'above-mrv'
        ? colors.destructive
        : band === 'in-mav-to-mrv'
          ? colors.warning
          : band === 'below-mev'
            ? colors.mutedFg
            : colors.fg;

  return (
    <View className="mb-3">
      <View className="flex-row items-baseline justify-between mb-1.5">
        <Label>{label}</Label>
        <View className="flex-row items-baseline gap-2">
          <NumMono>{sets}</NumMono>
          <Caption className="text-muted-fg dark:text-d-muted-fg">
            {VOLUME_BAND_LABELS[band].toUpperCase()}
          </Caption>
        </View>
      </View>
      <View
        className="border-2 border-fg dark:border-d-fg relative"
        style={{ height: 12, backgroundColor: colors.surface2 }}
      >
        {/* Filled portion */}
        <View
          style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: bandColor }}
        />
        {/* MEV marker */}
        <View
          style={{
            position: 'absolute',
            left: `${mevPct * 100}%`,
            top: -3,
            bottom: -3,
            width: 1,
            backgroundColor: colors.fg,
          }}
        />
        {/* MAV marker */}
        <View
          style={{
            position: 'absolute',
            left: `${mavPct * 100}%`,
            top: -3,
            bottom: -3,
            width: 1,
            backgroundColor: colors.fg,
          }}
        />
      </View>
      <View className="flex-row justify-between mt-1">
        <Caption className="text-muted-fg dark:text-d-muted-fg">{`MEV ${landmark.mev}`}</Caption>
        <Caption className="text-muted-fg dark:text-d-muted-fg">{`MAV ${landmark.mav}`}</Caption>
        <Caption className="text-muted-fg dark:text-d-muted-fg">{`MRV ${landmark.mrv}`}</Caption>
      </View>
    </View>
  );
}

function shortDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}
