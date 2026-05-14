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
  ListItem,
  NumMono,
  Rule,
  StatBlock,
} from '@/components/ui';
import { CloseBrut, PulseBrut } from '@/components/ui/icons/BrutalistIcons';
import { CARDIO_SPORT_LABELS, useCardio } from '@/lib/store/cardio';
import { useSettings } from '@/lib/settings';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function CardioListScreen() {
  const router = useRouter();
  const colors = useColors();
  const distanceUnit = useSettings((s) => s.units.distance);
  const sessions = useCardio((s) => s.sessions);

  const summary = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = sessions.filter((s) => s.startedAt >= weekAgo);
    const minutes = Math.round(
      recent.reduce((sum, s) => sum + s.durationSeconds / 60, 0),
    );
    const meters = recent.reduce((sum, s) => sum + (s.distanceMeters ?? 0), 0);
    return {
      sessionsThisWeek: recent.length,
      minutesThisWeek: minutes,
      distanceThisWeek: meters,
    };
  }, [sessions]);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Cardio · Conditioning</Caption>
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
        <Display>Cardio.</Display>
        <BodySm className="mt-2">
          Run, cycle, row, walk, HIIT, circuits. Manual entry + an interval timer.
        </BodySm>
      </View>

      <Rule weight="thick" />

      {/* Week summary if any sessions exist */}
      {sessions.length > 0 && (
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
                  label="Minutes"
                  value={String(summary.minutesThisWeek)}
                  unit="min"
                  size="l"
                />
              </View>
            </View>
            {summary.distanceThisWeek > 0 && (
              <View className="mt-4 pt-4 border-t-2 border-fg/30 dark:border-d-fg/30">
                <StatBlock
                  label={`Distance (${distanceUnit})`}
                  value={formatDistance(summary.distanceThisWeek, distanceUnit)}
                  unit={distanceUnit}
                  size="l"
                />
              </View>
            )}
          </View>
          <Rule />
        </>
      )}

      {/* Quick actions */}
      <View className="px-5 py-6 gap-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          hapticOnPress="heavy"
          onPress={() => router.push('/cardio/new' as never)}
        >
          Log a session
        </Button>
        <Button
          variant="secondary"
          fullWidth
          onPress={() => router.push('/cardio/timer' as never)}
        >
          Interval timer
        </Button>
      </View>

      <Rule />

      {/* Recent list */}
      <View className="px-5 py-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Recent</Heading2>
          <NumMono className="text-muted-fg dark:text-d-muted-fg">{sessions.length}</NumMono>
        </View>

        {sessions.length === 0 ? (
          <Card variant="default" className="p-5">
            <View className="items-center py-2">
              <View className="w-16 h-16 border-2 border-fg dark:border-d-fg items-center justify-center mb-4">
                <PulseBrut size={28} color={colors.fg} strokeWidth={2.5} />
              </View>
              <Body className="text-center text-muted-fg dark:text-d-muted-fg max-w-[260px]">
                Log your first cardio session — runs, intervals, rows. Manual entry only for v1.
              </Body>
            </View>
          </Card>
        ) : (
          sessions.slice(0, 10).map((s, i) => (
            <ListItem
              key={s.id}
              index={String(i + 1).padStart(2, '0')}
              title={CARDIO_SPORT_LABELS[s.sport]}
              badge={s.intervals ? <Badge variant="accent">Intervals</Badge> : undefined}
              meta={shortDate(s.startedAt)}
              metaSecondary={`${Math.round(s.durationSeconds / 60)} min`}
              noRule={i === Math.min(10, sessions.length) - 1}
            />
          ))
        )}
      </View>
    </Screen>
  );
}

function formatDistance(meters: number, unit: 'km' | 'mi'): string {
  if (unit === 'mi') {
    return (meters / 1609.34).toFixed(2);
  }
  return (meters / 1000).toFixed(2);
}

function shortDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}
