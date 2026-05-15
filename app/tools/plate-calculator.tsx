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
  NumXL,
  Rule,
  SegmentedControl,
  Stepper,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/lib/settings';
import { formatWeight, kgToLb, lbToKg } from '@/lib/units';

/**
 * Plate calculator — given a target total weight and a bar weight, return
 * the plate stack to load per side (largest first, descending).
 *
 * Internally everything is kg. UI shows plates in the user's preferred unit.
 */

const PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25, 0.5] as const;
const PLATES_LB = [45, 35, 25, 10, 5, 2.5, 1.25] as const;

type BarKey = '20' | '15' | '10' | '45' | '35' | '25' | '0';

const BAR_OPTIONS_KG: ReadonlyArray<{ value: BarKey; label: string }> = [
  { value: '20', label: '20 kg' },
  { value: '15', label: '15 kg' },
  { value: '10', label: 'EZ 10' },
  { value: '0', label: 'None' },
];

const BAR_OPTIONS_LB: ReadonlyArray<{ value: BarKey; label: string }> = [
  { value: '45', label: '45 lb' },
  { value: '35', label: '35 lb' },
  { value: '25', label: 'EZ 25' },
  { value: '0', label: 'None' },
];

type Plate = { kg: number; count: number };

function computePlatesPerSide(
  totalKg: number,
  barKg: number,
  availableKg: readonly number[],
): { plates: Plate[]; remainderKg: number } {
  if (totalKg < barKg) return { plates: [], remainderKg: totalKg - barKg };
  const perSideKg = (totalKg - barKg) / 2;
  if (perSideKg <= 0) return { plates: [], remainderKg: 0 };

  const result: Plate[] = [];
  let remaining = perSideKg;
  // Use floating-point–tolerant rounding so we don't get stuck on 0.0001 kg.
  for (const plate of availableKg) {
    let count = Math.floor((remaining + 1e-6) / plate);
    if (count > 0) {
      result.push({ kg: plate, count });
      remaining -= count * plate;
    }
  }
  return { plates: result, remainderKg: remaining };
}

export default function PlateCalculatorScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);

  // State is in user-unit for nicer stepping.
  const [totalUser, setTotalUser] = useState<number>(weightUnit === 'lb' ? 135 : 60);
  const [barOption, setBarOption] = useState<BarKey>(weightUnit === 'lb' ? '45' : '20');

  // Convert to kg for math
  const totalKg = weightUnit === 'lb' ? lbToKg(totalUser) : totalUser;
  const barRaw = Number(barOption);
  const barKg = weightUnit === 'lb' ? lbToKg(barRaw) : barRaw;

  // Pick plate denominations to match the unit space the user is thinking in.
  // We compute in kg using the user's unit's plate values converted.
  const availableKg = useMemo(() => {
    return weightUnit === 'lb'
      ? PLATES_LB.map((lb) => lbToKg(lb))
      : Array.from(PLATES_KG);
  }, [weightUnit]);

  const { plates, remainderKg } = useMemo(
    () => computePlatesPerSide(totalKg, barKg, availableKg),
    [totalKg, barKg, availableKg],
  );

  // For display, convert plate.kg back to user unit (the original plate value
  // before conversion, ideally) — but since availableKg is derived from the
  // unit-appropriate set, this round-trips cleanly.
  const platesDisplay = plates.map((p) => ({
    label: weightUnit === 'lb' ? kgToLb(p.kg).toFixed(2).replace(/\.?0+$/, '') : p.kg.toString(),
    count: p.count,
    kg: p.kg,
  }));

  const loadedKg = barKg + plates.reduce((sum, p) => sum + p.kg * p.count * 2, 0);
  const loadedDisplay = formatWeight(loadedKg, weightUnit);
  const remainderDisplay = Math.abs(remainderKg) < 0.01
    ? null
    : `+${formatWeight(remainderKg * 2, weightUnit)} short`;

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Tools · Plate calculator</Caption>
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
          <Display>Plate calc.</Display>
          <BodySm className="mt-2">
            What to load per side. Largest plate first.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Inputs */}
        <View className="px-5 py-5 gap-5">
          <View>
            <Label className="mb-2">Target weight</Label>
            <Stepper
              value={totalUser}
              onChange={setTotalUser}
              step={weightUnit === 'lb' ? 5 : 2.5}
              min={0}
              max={weightUnit === 'lb' ? 2000 : 1000}
              unit={weightUnit}
            />
          </View>

          <View>
            <Label className="mb-2">Bar weight</Label>
            <SegmentedControl
              options={weightUnit === 'lb' ? BAR_OPTIONS_LB : BAR_OPTIONS_KG}
              value={barOption}
              onChange={setBarOption}
              accessibilityLabel="Bar weight"
            />
          </View>
        </View>

        <Rule weight="thick" />

        {/* Result */}
        <View className="px-5 py-6 items-center">
          <Caption className="mb-2">PER SIDE</Caption>
          {plates.length === 0 ? (
            <View>
              <BodySm className="text-center">
                {totalKg < barKg ? 'Target is lighter than the bar.' : 'No plates needed.'}
              </BodySm>
            </View>
          ) : (
            <>
              <View className="flex-row flex-wrap gap-3 justify-center">
                {platesDisplay.map((p, i) => (
                  <View
                    key={i}
                    className="border-2 border-fg dark:border-d-fg px-3 py-3 min-w-[80px] items-center"
                  >
                    <NumXL className="text-3xl">{p.label}</NumXL>
                    <Caption className="text-muted-fg dark:text-d-muted-fg mt-1">
                      {`× ${p.count}`}
                    </Caption>
                  </View>
                ))}
              </View>
            </>
          )}

          <View className="mt-6 items-center">
            <Caption className="text-muted-fg dark:text-d-muted-fg">LOADS TO</Caption>
            <NumMono className="text-base mt-1">{loadedDisplay}</NumMono>
            {remainderDisplay && (
              <Caption className="text-accent mt-1">{remainderDisplay}</Caption>
            )}
          </View>
        </View>

        <Rule />

        {/* Hint */}
        <View className="px-5 py-5">
          <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">CHEAT SHEET</Caption>
          <BodySm>
            {weightUnit === 'lb'
              ? 'Plates used: 45, 35, 25, 10, 5, 2.5, 1.25 lb. Standard Olympic bar = 45 lb.'
              : 'Plates used: 25, 20, 15, 10, 5, 2.5, 1.25, 0.5 kg. Men\'s Olympic bar = 20 kg, women\'s = 15 kg.'}
          </BodySm>
        </View>
      </ScrollView>
    </Screen>
  );
}
