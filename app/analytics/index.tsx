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
import { useColors } from '@/design/theme';
import {
  derivePrs,
  dailyVolumeMap,
  weeklyVolume,
  volumeByMuscle,
  PR_REP_BUCKETS,
} from '@/lib/analytics';
import { getExercise } from '@/lib/exerciseDb';
import { MUSCLE_LABELS } from '@/lib/types';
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
                value: w.volumeKg,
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
                    value: m.volumeKg,
                    meta: weightUnit,
                  }))}
                />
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
                {`Best set per rep-bucket [${PR_REP_BUCKETS.join(', ')}]. Sorted by recency.`}
              </BodySm>
              {prs.slice(0, 20).map((pr, i) => {
                const ex = getExercise(pr.exerciseRef);
                return (
                  <Card key={`${pr.exerciseRef}-${pr.reps}-${i}`} variant="default" className="p-3 mb-2">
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
                      <NumMono>{`${pr.weightKg} ${weightUnit} × ${pr.reps}`}</NumMono>
                      <NumMono className="text-muted-fg dark:text-d-muted-fg">
                        {shortDate(pr.achievedAt)}
                      </NumMono>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

function shortDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}
