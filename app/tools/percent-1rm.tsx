import React, { useMemo, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  BodySm,
  Caption,
  Display,
  Label,
  NumMono,
  Rule,
  Stepper,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/lib/settings';
import { formatWeight, lbToKg } from '@/lib/units';

/**
 * % 1RM table with classical RPE / rep equivalents per Prilepin-style
 * programming. The percentages are the "what to load" reference; the rep
 * range column is the typical RIR/RPE pairing trainers use.
 */

const ROWS: Array<{ pct: number; reps: string; intent: string }> = [
  { pct: 100, reps: '1', intent: 'Max' },
  { pct: 95, reps: '2', intent: 'Near-max' },
  { pct: 92.5, reps: '3', intent: 'Heavy single in reserve' },
  { pct: 90, reps: '3-4', intent: 'Strength' },
  { pct: 87.5, reps: '4-5', intent: 'Strength' },
  { pct: 85, reps: '5-6', intent: 'Strength · main work' },
  { pct: 82.5, reps: '6-7', intent: 'Hypertrophy bias' },
  { pct: 80, reps: '7-8', intent: 'Hypertrophy · main' },
  { pct: 77.5, reps: '8-9', intent: 'Hypertrophy' },
  { pct: 75, reps: '9-10', intent: 'Hypertrophy' },
  { pct: 70, reps: '11-12', intent: 'Volume / pump' },
  { pct: 65, reps: '13-15', intent: 'Volume / endurance' },
  { pct: 60, reps: '16-20', intent: 'Endurance' },
  { pct: 50, reps: '20+', intent: 'Warm-up / activation' },
];

export default function Percent1RmScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);

  const [oneRmUser, setOneRmUser] = useState<number>(weightUnit === 'lb' ? 315 : 140);

  const oneRmKg = weightUnit === 'lb' ? lbToKg(oneRmUser) : oneRmUser;

  const rows = useMemo(
    () =>
      ROWS.map((r) => ({
        ...r,
        weightKg: oneRmKg * (r.pct / 100),
      })),
    [oneRmKg],
  );

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Tools · % of 1RM</Caption>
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
        <View className="px-5 pt-6 pb-4">
          <Display>% 1RM.</Display>
          <BodySm className="mt-2">
            Full load table. Pick a row by training intent.
          </BodySm>
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-5">
          <Label className="mb-2">Your 1RM</Label>
          <Stepper
            value={oneRmUser}
            onChange={setOneRmUser}
            step={weightUnit === 'lb' ? 5 : 2.5}
            min={0}
            max={weightUnit === 'lb' ? 2000 : 1000}
            unit={weightUnit}
          />
        </View>

        <Rule weight="thick" />

        {/* Table header */}
        <View className="px-5 py-3 flex-row items-baseline border-b-2 border-fg dark:border-d-fg">
          <Caption className="w-12">%</Caption>
          <Caption className="flex-1">LOAD</Caption>
          <Caption className="w-14 text-right">REPS</Caption>
          <Caption className="w-2/5 text-right pl-3">INTENT</Caption>
        </View>

        {rows.map((r) => (
          <View
            key={r.pct}
            className="px-5 py-3 flex-row items-baseline border-b-2 border-fg/10 dark:border-d-fg/10"
          >
            <NumMono className="w-12">{`${r.pct}%`}</NumMono>
            <NumMono className="flex-1">{formatWeight(r.weightKg, weightUnit)}</NumMono>
            <NumMono className="w-14 text-right text-muted-fg dark:text-d-muted-fg">
              {r.reps}
            </NumMono>
            <Caption className="w-2/5 text-right pl-3 text-muted-fg dark:text-d-muted-fg">
              {r.intent}
            </Caption>
          </View>
        ))}

        <View className="px-5 py-5">
          <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">NOTE</Caption>
          <BodySm>
            Rep ranges assume RPE 7-9 (1-3 reps in reserve). Hitting full reps
            at the listed percentage with multiple reps in reserve means your
            true 1RM is higher than entered.
          </BodySm>
        </View>
      </ScrollView>
    </Screen>
  );
}
