import React, { useMemo, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  BodySm,
  Caption,
  Display,
  Heading2,
  Label,
  NumMono,
  NumXL,
  Rule,
  Stepper,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/lib/settings';
import { formatWeight, lbToKg } from '@/lib/units';

/**
 * 1RM calculator using the Epley formula:
 *   1RM = w × (1 + r/30)
 *
 * Plus four common reference formulas for cross-checking:
 *   Brzycki: w × 36 / (37 − r)
 *   Lombardi: w × r^0.10
 *   O'Conner: w × (1 + r/40)
 *   Wathan: 100 × w / (48.8 + 53.8 × e^(-0.075r))
 */

function epley(w: number, r: number): number {
  return w * (1 + r / 30);
}
function brzycki(w: number, r: number): number {
  if (r >= 37) return 0;
  return (w * 36) / (37 - r);
}
function lombardi(w: number, r: number): number {
  return w * Math.pow(r, 0.1);
}
function oconner(w: number, r: number): number {
  return w * (1 + r / 40);
}
function wathan(w: number, r: number): number {
  return (100 * w) / (48.8 + 53.8 * Math.exp(-0.075 * r));
}

export default function OneRmCalculatorScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);

  const [weightUser, setWeightUser] = useState<number>(weightUnit === 'lb' ? 225 : 100);
  const [reps, setReps] = useState<number>(5);

  const weightKg = weightUnit === 'lb' ? lbToKg(weightUser) : weightUser;

  const estimates = useMemo(() => {
    if (weightKg <= 0 || reps <= 0) return null;
    if (reps === 1) return null; // 1RM is the set itself
    return {
      epley: epley(weightKg, reps),
      brzycki: brzycki(weightKg, reps),
      lombardi: lombardi(weightKg, reps),
      oconner: oconner(weightKg, reps),
      wathan: wathan(weightKg, reps),
    };
  }, [weightKg, reps]);

  const consensus = useMemo(() => {
    if (!estimates) return null;
    const vals = Object.values(estimates).filter((v) => v > 0);
    if (vals.length === 0) return null;
    const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
    return avg;
  }, [estimates]);

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Tools · 1RM calculator</Caption>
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
          <Display>1RM calc.</Display>
          <BodySm className="mt-2">
            Estimate your one-rep max from a working set.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Inputs */}
        <View className="px-5 py-5 gap-5">
          <View>
            <Label className="mb-2">Weight lifted</Label>
            <Stepper
              value={weightUser}
              onChange={setWeightUser}
              step={weightUnit === 'lb' ? 5 : 2.5}
              min={0}
              max={weightUnit === 'lb' ? 2000 : 1000}
              unit={weightUnit}
            />
          </View>

          <View>
            <Label className="mb-2">Reps performed</Label>
            <Stepper
              value={reps}
              onChange={(v) => setReps(Math.round(v))}
              step={1}
              min={1}
              max={15}
              unit="reps"
            />
          </View>
        </View>

        <Rule weight="thick" />

        {/* Headline result */}
        <View className="px-5 py-8 items-center">
          <Caption className="mb-2">ESTIMATED 1RM</Caption>
          {reps === 1 ? (
            <View className="items-center">
              <NumXL className="text-5xl">{formatWeight(weightKg, weightUnit, { withUnit: false })}</NumXL>
              <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
                {`${weightUnit} · that IS your 1RM`}
              </Caption>
            </View>
          ) : consensus !== null && estimates !== null ? (
            <View className="items-center">
              <NumXL className="text-5xl">{formatWeight(consensus, weightUnit, { withUnit: false })}</NumXL>
              <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
                {`${weightUnit} · consensus of 5 formulas`}
              </Caption>
            </View>
          ) : (
            <BodySm>Enter weight and reps.</BodySm>
          )}
        </View>

        {estimates && (
          <>
            <Rule />
            <View className="px-5 py-6">
              <Heading2 className="mb-3">By formula</Heading2>
              <FormulaRow label="Epley" value={estimates.epley} unit={weightUnit} note="most common" />
              <FormulaRow label="Brzycki" value={estimates.brzycki} unit={weightUnit} />
              <FormulaRow label="Lombardi" value={estimates.lombardi} unit={weightUnit} />
              <FormulaRow label="O'Conner" value={estimates.oconner} unit={weightUnit} />
              <FormulaRow label="Wathan" value={estimates.wathan} unit={weightUnit} note="best > 5 reps" />
            </View>
          </>
        )}

        <Rule />

        <View className="px-5 py-5">
          <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">NOTE</Caption>
          <BodySm>
            1RM estimates degrade above 6 reps. Within RPE 7-9 territory (1-3 reps in reserve)
            these formulas are reliable to ±3-5%. Never actually attempt the estimated weight
            cold — work up.
          </BodySm>
        </View>
      </ScrollView>
    </Screen>
  );
}

function FormulaRow({
  label,
  value,
  unit,
  note,
}: {
  label: string;
  value: number;
  unit: 'kg' | 'lb';
  note?: string;
}) {
  return (
    <View className="flex-row items-baseline py-2 border-b-2 border-fg/10 dark:border-d-fg/10">
      <Label className="w-24">{label}</Label>
      <NumMono className="flex-1">{formatWeight(value, unit)}</NumMono>
      {note && (
        <Caption className="text-muted-fg dark:text-d-muted-fg">{note}</Caption>
      )}
    </View>
  );
}
