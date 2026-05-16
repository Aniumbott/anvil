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
  Heading2,
  IconActionChip,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { MeasureBrut, MobilityBrut, PulseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useBody, isoDate } from '@/lib/store/body';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/lib/settings';
import { formatWeight } from '@/lib/units';

/**
 * Body tab — daily check-in entry + recent check-ins + mobility shortcut.
 *
 * Renders a focused empty state when no check-in exists for today, plus
 * cards summarising the last few check-ins so the page is useful even on
 * non-log days.
 */
export default function BodyScreen() {
  const router = useRouter();
  const colors = useColors();
  const checkins = useBody((s) => s.checkins);
  const weightUnit = useSettings((s) => s.units.weight);

  const today = isoDate(new Date());
  const todayCheckin = checkins[today];

  const recent = useMemo(() => {
    const days = Object.keys(checkins).sort().reverse();
    return days.slice(0, 5).map((day) => ({ day, data: checkins[day] }));
  }, [checkins]);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Recovery · Mobility · Metrics</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Body.</Display>
        <BodySm className="mt-2">
          Daily check-in, bodyweight, sleep, soreness, mobility routines.
        </BodySm>
      </View>

      <Rule weight="thick" />

      {/* Primary CTA: today's check-in */}
      <View className="px-5 py-6">
        {todayCheckin ? (
          <Card variant="default" className="p-4 mb-3">
            <View className="flex-row items-baseline justify-between mb-2">
              <Caption>TODAY</Caption>
              <Badge variant="success">Logged</Badge>
            </View>
            <View className="flex-row flex-wrap gap-4">
              {todayCheckin.bodyweightKg !== undefined && (
                <SummaryStat
                  label="Weight"
                  value={formatWeight(todayCheckin.bodyweightKg, weightUnit)}
                />
              )}
              {todayCheckin.sleepHours !== undefined && (
                <SummaryStat label="Sleep" value={`${todayCheckin.sleepHours}h`} />
              )}
              {todayCheckin.readiness !== undefined && (
                <SummaryStat label="Readiness" value={`${todayCheckin.readiness}/10`} />
              )}
            </View>
            <View className="mt-3">
              <Button
                variant="secondary"
                fullWidth
                onPress={() => {
                  haptic.light();
                  router.push('/body/checkin' as never);
                }}
              >
                Update check-in
              </Button>
            </View>
          </Card>
        ) : (
          <View className="items-center py-6">
            <View className="mb-4">
              <PulseBrut size={48} color={colors.fg} strokeWidth={2.5} />
            </View>
            <Heading2 className="mb-2">No check-in today</Heading2>
            <BodySm className="text-center mb-6 max-w-[320px]">
              30 seconds: bodyweight, sleep, readiness, soreness on a body map.
            </BodySm>
            <View className="w-full">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onPress={() => {
                  haptic.light();
                  router.push('/body/checkin' as never);
                }}
              >
                Start check-in
              </Button>
            </View>
          </View>
        )}
      </View>

      <Rule />

      {/* Secondary actions — compact icon-chip row instead of stacked full-
          width buttons. Each chip keeps a 1-word visible label so the icon
          isn't doing all the semantic work. */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">More</Heading2>
        <View className="flex-row gap-3">
          <IconActionChip
            icon={MobilityBrut}
            label="Mobility"
            accessibilityLabel="Browse mobility routines"
            onPress={() => router.push('/body/mobility' as never)}
          />
          <IconActionChip
            icon={MeasureBrut}
            label="Measure"
            accessibilityLabel="Log body measurements"
            onPress={() => router.push('/body/measurements' as never)}
          />
        </View>
      </View>

      {recent.length > 0 && (
        <>
          <Rule />
          <View className="px-5 py-6">
            <View className="flex-row items-baseline justify-between mb-3">
              <Heading2>Recent</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">
                {recent.length}
              </NumMono>
            </View>
            {recent.map(({ day, data }) => {
              if (!data) return null;
              return (
                <Pressable
                  key={day}
                  onPress={() => {
                    haptic.light();
                    router.push('/body/checkin' as never);
                  }}
                  android_ripple={null}
                  accessibilityRole="button"
                  accessibilityLabel={`Open check-in for ${day}`}
                >
                  <View className="flex-row items-baseline py-3 border-b-2 border-fg/10 dark:border-d-fg/10">
                    <NumMono className="w-24 text-muted-fg dark:text-d-muted-fg">
                      {day}
                    </NumMono>
                    <View className="flex-1 flex-row flex-wrap gap-3">
                      {data.bodyweightKg !== undefined && (
                        <Body className="text-muted-fg dark:text-d-muted-fg">
                          {formatWeight(data.bodyweightKg, weightUnit)}
                        </Body>
                      )}
                      {data.sleepHours !== undefined && (
                        <Body className="text-muted-fg dark:text-d-muted-fg">
                          {`${data.sleepHours}h sleep`}
                        </Body>
                      )}
                      {data.readiness !== undefined && (
                        <Body className="text-muted-fg dark:text-d-muted-fg">
                          {`RDI ${data.readiness}/10`}
                        </Body>
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Caption className="text-muted-fg dark:text-d-muted-fg">{label}</Caption>
      <Label className="mt-1">{value}</Label>
    </View>
  );
}
