import React, { useMemo, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  BodySm,
  Caption,
  Card,
  Display,
  Heading2,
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
import { useProfile, ageFromDob } from '@/lib/store/profile';
import { useBody } from '@/lib/store/body';
import { kgToLb, lbToKg } from '@/lib/units';

/**
 * Macros calculator.
 *
 * 1. BMR via Mifflin-St Jeor (most accurate for general population):
 *      Men:   10w + 6.25h − 5a + 5
 *      Women: 10w + 6.25h − 5a − 161
 *    w = kg, h = cm, a = years
 *
 * 2. TDEE = BMR × activity multiplier:
 *      Sedentary 1.2 · Light 1.375 · Moderate 1.55 · Active 1.725 · Very active 1.9
 *
 * 3. Goal calorie adjustment:
 *      Cut (lose): TDEE − 20%
 *      Maintain: TDEE
 *      Bulk (gain): TDEE + 10%
 *
 * 4. Macro split (athlete-leaning):
 *      Protein: 2.0 g per kg of bodyweight (4 kcal/g)
 *      Fat: 25% of total calories (9 kcal/g)
 *      Carbs: remainder (4 kcal/g)
 */

type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
type Goal = 'cut' | 'maintain' | 'bulk';

const ACTIVITY_OPTIONS: ReadonlyArray<{ value: Activity; label: string }> = [
  { value: 'sedentary', label: 'Sed.' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Mod.' },
  { value: 'active', label: 'Act.' },
  { value: 'very-active', label: 'V.act.' },
];

const ACTIVITY_MULT: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  'very-active': 1.9,
};

const ACTIVITY_DESC: Record<Activity, string> = {
  sedentary: 'Desk job, little exercise.',
  light: 'Light exercise 1-3×/week.',
  moderate: 'Moderate exercise 3-5×/week.',
  active: 'Heavy training 6-7×/week.',
  'very-active': 'Twice-daily training or physical job.',
};

const GOAL_OPTIONS: ReadonlyArray<{ value: Goal; label: string }> = [
  { value: 'cut', label: 'Cut' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'bulk', label: 'Bulk' },
];

const GOAL_DELTA: Record<Goal, number> = {
  cut: -0.2,
  maintain: 0,
  bulk: 0.1,
};

export default function MacrosScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);
  const profile = useProfile((s) => s.profile);
  const latestBody = useBody((s) => {
    const days = Object.keys(s.checkins).sort();
    const lastDay = days[days.length - 1];
    return lastDay ? s.checkins[lastDay] : undefined;
  });

  const initialBodyweightKg =
    latestBody?.bodyweightKg ?? 75;

  const [bodyweightUser, setBodyweightUser] = useState<number>(
    weightUnit === 'lb' ? Math.round(kgToLb(initialBodyweightKg)) : initialBodyweightKg,
  );
  const [heightCm, setHeightCm] = useState<number>(profile.heightCm ?? 175);
  const [age, setAge] = useState<number>(ageFromDob(profile.dob) ?? 30);
  const [activity, setActivity] = useState<Activity>('moderate');
  const [goal, setGoal] = useState<Goal>('maintain');

  const sex: 'male' | 'female' = profile.gender === 'female' ? 'female' : 'male';
  const bodyweightKg = weightUnit === 'lb' ? lbToKg(bodyweightUser) : bodyweightUser;

  const result = useMemo(() => {
    const bmr =
      10 * bodyweightKg +
      6.25 * heightCm -
      5 * age +
      (sex === 'male' ? 5 : -161);
    const tdee = bmr * ACTIVITY_MULT[activity];
    const target = tdee * (1 + GOAL_DELTA[goal]);

    const proteinG = Math.round(bodyweightKg * 2.0);
    const fatKcal = target * 0.25;
    const fatG = Math.round(fatKcal / 9);
    const proteinKcal = proteinG * 4;
    const carbKcal = target - proteinKcal - fatG * 9;
    const carbsG = Math.max(0, Math.round(carbKcal / 4));

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      target: Math.round(target),
      protein: proteinG,
      fat: fatG,
      carbs: carbsG,
    };
  }, [bodyweightKg, heightCm, age, sex, activity, goal]);

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Tools · Macros</Caption>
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
          <Display>Macros.</Display>
          <BodySm className="mt-2">
            TDEE via Mifflin-St Jeor. Protein at 2 g/kg, fat at 25% kcal,
            carbs fill the rest.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Inputs */}
        <View className="px-5 py-5 gap-5">
          <View>
            <Label className="mb-2">Bodyweight</Label>
            <Stepper
              value={bodyweightUser}
              onChange={setBodyweightUser}
              step={weightUnit === 'lb' ? 1 : 0.5}
              min={weightUnit === 'lb' ? 88 : 40}
              max={weightUnit === 'lb' ? 440 : 200}
              unit={weightUnit}
            />
          </View>

          <View>
            <Label className="mb-2">Height (cm)</Label>
            <Stepper
              value={heightCm}
              onChange={setHeightCm}
              step={1}
              min={140}
              max={220}
              unit="cm"
            />
          </View>

          <View>
            <Label className="mb-2">Age</Label>
            <Stepper
              value={age}
              onChange={(v) => setAge(Math.round(v))}
              step={1}
              min={15}
              max={90}
              unit="yrs"
            />
          </View>

          <View>
            <Label className="mb-2">Activity</Label>
            <SegmentedControl
              options={ACTIVITY_OPTIONS}
              value={activity}
              onChange={setActivity}
              accessibilityLabel="Activity level"
            />
            <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
              {ACTIVITY_DESC[activity]}
            </Caption>
          </View>

          <View>
            <Label className="mb-2">Goal</Label>
            <SegmentedControl
              options={GOAL_OPTIONS}
              value={goal}
              onChange={setGoal}
              accessibilityLabel="Goal"
            />
            <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
              {goal === 'cut'
                ? '−20% from TDEE. Around 0.5-0.7 kg / 1-1.5 lb loss per week.'
                : goal === 'bulk'
                  ? '+10% on TDEE. Around 0.2-0.3 kg / 0.5 lb gain per week.'
                  : 'Match TDEE. Recomp territory.'}
            </Caption>
          </View>
        </View>

        <Rule weight="thick" />

        {/* Headline */}
        <View className="px-5 py-8 items-center">
          <Caption className="mb-2">DAILY TARGET</Caption>
          <NumXL className="text-5xl">{result.target}</NumXL>
          <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">kcal</Caption>
        </View>

        <Rule />

        {/* Macros */}
        <View className="px-5 py-6">
          <Heading2 className="mb-3">Macros</Heading2>
          <MacroRow label="Protein" grams={result.protein} kcalPerG={4} note="2 g/kg bw" />
          <MacroRow label="Fat" grams={result.fat} kcalPerG={9} note="25% of kcal" />
          <MacroRow label="Carbs" grams={result.carbs} kcalPerG={4} note="remainder" />
        </View>

        <Rule />

        {/* Breakdown */}
        <View className="px-5 py-6">
          <Heading2 className="mb-3">Breakdown</Heading2>
          <BreakdownRow label="BMR" value={`${result.bmr} kcal`} note="resting" />
          <BreakdownRow
            label="TDEE"
            value={`${result.tdee} kcal`}
            note={`× ${ACTIVITY_MULT[activity]}`}
          />
          <BreakdownRow
            label="Goal adj."
            value={
              GOAL_DELTA[goal] === 0
                ? '0 kcal'
                : `${GOAL_DELTA[goal] > 0 ? '+' : ''}${Math.round(result.tdee * GOAL_DELTA[goal])} kcal`
            }
            note={goal === 'cut' ? '−20%' : goal === 'bulk' ? '+10%' : 'maintain'}
          />
        </View>

        <Rule />

        <View className="px-5 py-5">
          <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">NOTE</Caption>
          <BodySm>
            These are starting numbers. Track weight trends over 2-3 weeks
            and adjust calories ±100-200 kcal/day based on actual rate of
            change. Mifflin-St Jeor is most accurate for non-extreme body
            compositions — endurance athletes and very lean / very obese
            people should expect ±15% variance.
          </BodySm>
        </View>
      </ScrollView>
    </Screen>
  );
}

function MacroRow({
  label,
  grams,
  kcalPerG,
  note,
}: {
  label: string;
  grams: number;
  kcalPerG: number;
  note: string;
}) {
  return (
    <Card variant="default" className="p-4 mb-2">
      <View className="flex-row items-baseline justify-between mb-1">
        <Label>{label}</Label>
        <NumMono>{`${grams} g`}</NumMono>
      </View>
      <View className="flex-row items-baseline justify-between">
        <Caption className="text-muted-fg dark:text-d-muted-fg">{note}</Caption>
        <Caption className="text-muted-fg dark:text-d-muted-fg">
          {`${grams * kcalPerG} kcal`}
        </Caption>
      </View>
    </Card>
  );
}

function BreakdownRow({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <View className="flex-row items-baseline py-2 border-b-2 border-fg/10 dark:border-d-fg/10">
      <Label className="w-24">{label}</Label>
      <NumMono className="flex-1">{value}</NumMono>
      <Caption className="text-muted-fg dark:text-d-muted-fg">{note}</Caption>
    </View>
  );
}
