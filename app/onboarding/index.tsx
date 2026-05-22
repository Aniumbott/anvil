import React, { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Body,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  Input,
  Label,
  Rule,
  SegmentedControl,
  Stepper,
  useToast,
} from '@/components/ui';
import { haptic } from '@/lib/haptics';
import { useOnboarding } from '@/lib/store/onboarding';
import { useProfile, type Gender } from '@/lib/store/profile';
import { usePrograms } from '@/lib/store/programs';
import { useSettings } from '@/lib/settings';
import { useOnboardingUsage, ONBOARDING_MAX_RUNS } from '@/lib/store/onboardingUsage';
import { hasOnboardingKey } from '@/lib/gemini';
import {
  designOnboardingProgram,
  generatedProgramToProgram,
  type OnboardingProgramInput,
} from '@/lib/agent/onboardingProgram';
import { useAllPrograms } from '@/lib/repo/library';
import {
  EQUIPMENT_LABELS,
  type Equipment,
  type ProgramGoal,
  type Program,
} from '@/lib/types';
import { kgToLb, lbToKg } from '@/lib/units';

/**
 * Multi-step onboarding flow.
 *
 * Steps:
 *   0. Welcome + privacy
 *   1. Goals (multi-select)
 *   2. Schedule (days/week + session length)
 *   3. Equipment
 *   4. Physical params (sex, age, height, weight)
 *   5. Experience + injuries
 *   6. Generate program (AI call) + activate
 *
 * Draft state is persisted to AsyncStorage so the user can resume on
 * relaunch. Calling `complete()` sets the completion flag and routes
 * the user to /(tabs)/train.
 */

const TOTAL_STEPS = 8;

/**
 * Score a bundled program against the user's onboarding answers. Higher is
 * better. Used as the offline fallback when the AI generator fails.
 */
function scoreProgram(
  p: Program,
  goals: ProgramGoal[],
  daysPerWeek: number,
  equipment: Equipment[],
  experience: 'novice' | 'intermediate' | 'advanced',
): number {
  let score = 0;
  // Goal match (heavy weight on primary goal)
  if (goals[0] && p.goals.includes(goals[0])) score += 6;
  for (const g of goals.slice(1)) {
    if (p.goals.includes(g)) score += 2;
  }
  // Days/week proximity
  const diff = Math.abs(p.daysPerWeek - daysPerWeek);
  score += Math.max(0, 4 - diff * 2);
  // Equipment overlap — each match adds 0.5
  const userEquip = new Set(equipment);
  let equipMatches = 0;
  for (const e of p.equipment) {
    if (userEquip.has(e)) equipMatches += 1;
  }
  score += Math.min(equipMatches, 6) * 0.5;
  // Experience match
  const expMap: Record<typeof experience, Program['level']> = {
    novice: 'novice',
    intermediate: 'intermediate',
    advanced: 'advanced',
  };
  if (p.level === expMap[experience]) score += 2;
  return score;
}

const GOAL_OPTIONS: ReadonlyArray<{ value: ProgramGoal; label: string }> = [
  { value: 'strength', label: 'Strength' },
  { value: 'hypertrophy', label: 'Size' },
  { value: 'conditioning', label: 'Cardio' },
  { value: 'general', label: 'General' },
];

const EQUIPMENT_PRESETS: Equipment[] = [
  'barbell',
  'dumbbells',
  'kettlebells',
  'plates',
  'bench',
  'pull-up-bar',
  'dip-bar',
  'cables',
  'machines',
  'bodyweight',
  'bands',
];

const EXPERIENCE_OPTIONS: ReadonlyArray<{
  value: 'novice' | 'intermediate' | 'advanced';
  label: string;
}> = [
  { value: 'novice', label: '<1 yr' },
  { value: 'intermediate', label: '1-3 yrs' },
  { value: 'advanced', label: '3+ yrs' },
];

const SEX_OPTIONS: ReadonlyArray<{ value: Gender; label: string }> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'NB' },
  { value: 'prefer-not-to-say', label: 'Skip' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const toast = useToast();
  const weightUnit = useSettings((s) => s.units.weight);
  const draft = useOnboarding((s) => s.draft);
  const setDraft = useOnboarding((s) => s.setDraft);
  const complete = useOnboarding((s) => s.complete);
  const setProfile = useProfile((s) => s.setProfile);
  const addSavedProgram = usePrograms((s) => s.addSavedProgram);
  const setActive = usePrograms((s) => s.setActive);
  const onboardingRuns = useOnboardingUsage((s) => s.runs);
  const allPrograms = useAllPrograms();

  const [step, setStep] = useState<number>(draft.step ?? 0);
  const [goals, setGoals] = useState<ProgramGoal[]>(
    (draft.goals as ProgramGoal[]) ?? ['hypertrophy'],
  );
  const [daysPerWeek, setDaysPerWeek] = useState<number>(draft.daysPerWeek ?? 4);
  const [sessionMinutes, setSessionMinutes] = useState<number>(draft.sessionMinutes ?? 60);
  const [equipment, setEquipment] = useState<Equipment[]>(
    (draft.equipment as Equipment[]) ?? ['barbell', 'dumbbells', 'bench'],
  );
  const [sex, setSex] = useState<Gender>(draft.sex ?? 'male');
  const [age, setAge] = useState<number>(draft.age ?? 28);
  const [heightCm, setHeightCm] = useState<number>(draft.heightCm ?? 175);
  const [weightKg, setWeightKg] = useState<number>(draft.weightKg ?? 75);
  const [experience, setExperience] = useState<'novice' | 'intermediate' | 'advanced'>(
    draft.experience ?? 'intermediate',
  );
  const [injuriesText, setInjuriesText] = useState<string>(draft.injuriesText ?? '');
  const [notes, setNotes] = useState<string>(draft.notes ?? '');

  const [generating, setGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Persist whatever the user touches so a force-quit doesn't lose progress.
  useEffect(() => {
    setDraft({
      step,
      goals: goals as string[],
      equipment: equipment as string[],
      daysPerWeek,
      sessionMinutes,
      sex,
      age,
      heightCm,
      weightKg,
      experience,
      injuriesText,
      notes,
    });
  }, [
    step,
    goals,
    equipment,
    daysPerWeek,
    sessionMinutes,
    sex,
    age,
    heightCm,
    weightKg,
    experience,
    injuriesText,
    notes,
    setDraft,
  ]);

  // Continue/Back buttons fire their own light haptic via Button's default
  // hapticOnPress — no inline haptic here (would stack a second light voice
  // through dedup before the press lands).
  const goNext = () => {
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  };
  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0));
  };

  const finalize = (programActivated: boolean) => {
    // Persist profile values to useProfile so coach + analytics pick them up.
    const injuries = injuriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setProfile({
      gender: sex,
      heightCm,
      trainingYears:
        experience === 'novice' ? 0.5 : experience === 'intermediate' ? 2 : 4,
      injuries: injuries.length > 0 ? injuries : undefined,
      notes: notes.trim() || undefined,
    });
    complete();
    toast.show({
      kind: 'success',
      message: programActivated
        ? 'Welcome to Anvil. Your starter program is live.'
        : 'Welcome to Anvil. Pick a program from /programs when ready.',
    });
    router.replace('/(tabs)/train' as never);
  };

  const onGenerate = async () => {
    if (generating) return;
    setGenerationError(null);
    setGenerating(true);
    // Press feedback comes from the Generate Button's hapticOnPress="heavy"
    // — firing haptic.medium() here would mix two anvil voices on the same
    // press (heavy + clang).

    const input: OnboardingProgramInput = {
      goal: goals[0] ?? 'general',
      daysPerWeek: (daysPerWeek as 3 | 4 | 5 | 6) ?? 4,
      sessionMinutes,
      equipment,
      experience,
      athlete: {
        sex:
          sex === 'male' ? 'male' : sex === 'female' ? 'female' : 'other',
        age,
        heightCm,
        weightKg,
        injuries: injuriesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        notes: notes.trim() || undefined,
      },
    };

    const result = await designOnboardingProgram(input);
    if (!result.ok) {
      setGenerating(false);
      if (result.error.kind === 'missing-key') {
        setGenerationError(
          'Onboarding AI isn\'t configured. You can finish manually — pick a program from the library after this.',
        );
      } else if (result.error.kind === 'rate-limit') {
        setGenerationError(result.error.details ?? 'AI rate-limited. Try the manual path.');
      } else if (result.error.kind === 'safety-block') {
        setGenerationError(
          result.error.details
            ? `Gemini declined to generate (${result.error.details}). Use the auto-pick below.`
            : 'Gemini declined to generate. Use the auto-pick below.',
        );
      } else {
        setGenerationError(result.error.details ?? 'Something went wrong. You can still finish manually.');
      }
      return;
    }

    const program = generatedProgramToProgram(result.value);
    addSavedProgram(program);
    setActive(program.id);
    setGenerating(false);
    finalize(true);
  };

  /**
   * Fallback: pick the best-matching bundled program when the AI is
   * unavailable. Guarantees the user lands on Train with a real active
   * program instead of an empty state.
   */
  const onPickBundled = () => {
    if (allPrograms.length === 0) {
      finalize(false);
      return;
    }
    // Button's hapticOnPress drives the press feedback.
    const scored = allPrograms
      .map((p) => ({ p, s: scoreProgram(p, goals, daysPerWeek, equipment, experience) }))
      .sort((a, b) => b.s - a.s);
    const best = scored[0]?.p;
    if (!best) {
      finalize(false);
      return;
    }
    setActive(best.id);
    finalize(true);
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{`Setup · Step ${step + 1} of ${TOTAL_STEPS}`}</Caption>
        {step > 0 && step < TOTAL_STEPS - 1 && (
          <Pressable onPress={goBack} android_ripple={null} accessibilityLabel="Back">
            <Label>← Back</Label>
          </Pressable>
        )}
      </View>
      <Rule />

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          {step === 0 && (
            <WelcomeStep
              onSkip={() => finalize(false)}
              onContinue={goNext}
              onboardingRuns={onboardingRuns}
            />
          )}
          {step === 1 && (
            <GoalsStep
              goals={goals}
              setGoals={setGoals}
              onContinue={goNext}
            />
          )}
          {step === 2 && (
            <ScheduleStep
              daysPerWeek={daysPerWeek}
              setDaysPerWeek={setDaysPerWeek}
              sessionMinutes={sessionMinutes}
              setSessionMinutes={setSessionMinutes}
              onContinue={goNext}
            />
          )}
          {step === 3 && (
            <EquipmentStep
              equipment={equipment}
              setEquipment={setEquipment}
              onContinue={goNext}
            />
          )}
          {step === 4 && (
            <PhysicalStep
              sex={sex}
              setSex={setSex}
              age={age}
              setAge={setAge}
              heightCm={heightCm}
              setHeightCm={setHeightCm}
              weightKg={weightKg}
              setWeightKg={setWeightKg}
              weightUnit={weightUnit}
              onContinue={goNext}
            />
          )}
          {step === 5 && (
            <ExperienceStep
              experience={experience}
              setExperience={setExperience}
              injuriesText={injuriesText}
              setInjuriesText={setInjuriesText}
              notes={notes}
              setNotes={setNotes}
              onContinue={goNext}
            />
          )}
          {step === 6 && <GlossaryStep onContinue={goNext} />}
          {step === 7 && (
            <GenerateStep
              generating={generating}
              generationError={generationError}
              onGenerate={onGenerate}
              onPickBundled={onPickBundled}
              onSkipAndFinish={() => finalize(false)}
              hasKey={hasOnboardingKey()}
              onboardingCanRun={useOnboardingUsage.getState().canRun()}
            />
          )}
        </ScrollView>
    </Screen>
  );
}

// ─── Steps ────────────────────────────────────────────────────────────

function WelcomeStep({
  onSkip,
  onContinue,
  onboardingRuns,
}: {
  onSkip: () => void;
  onContinue: () => void;
  onboardingRuns: number;
}) {
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>Anvil.</Display>
        <BodySm className="mt-2">
          A strength-training notebook that doesn't get in your way.
          Train, log, recover, repeat. Six steps to set you up.
        </BodySm>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-6 gap-4">
        <Card variant="default" className="p-4">
          <Heading2 className="mb-1">Privacy first</Heading2>
          <BodySm>
            Everything stays on your device. Sign in only if you want
            cloud backup. The Coach is local-key — you bring your own
            Gemini key for chat (free tier is plenty).
          </BodySm>
        </Card>
        <Card variant="default" className="p-4">
          <Heading2 className="mb-1">Onboarding AI</Heading2>
          <BodySm>
            For the next ~5 minutes we'll use a shared AI key (free) to
            build your starter program. After that, the chat Coach uses
            your own key, set in Settings.
          </BodySm>
        </Card>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-6 gap-3">
        <Button variant="primary" size="lg" fullWidth onPress={onContinue}>
          Let's set up
        </Button>
        <Button variant="secondary" fullWidth onPress={onSkip}>
          Skip — I'll set things up manually
        </Button>
        {onboardingRuns > 0 && (
          <Caption className="text-muted-fg dark:text-d-muted-fg text-center mt-2">
            {`${onboardingRuns} / ${ONBOARDING_MAX_RUNS} onboarding runs used on this device.`}
          </Caption>
        )}
      </View>
    </>
  );
}

function GoalsStep({
  goals,
  setGoals,
  onContinue,
}: {
  goals: ProgramGoal[];
  setGoals: (g: ProgramGoal[]) => void;
  onContinue: () => void;
}) {
  const toggle = (g: ProgramGoal) => {
    haptic.light();
    if (goals.includes(g)) {
      setGoals(goals.filter((x) => x !== g));
    } else {
      setGoals([...goals, g]);
    }
  };
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>Goals.</Display>
        <BodySm className="mt-2">
          What are you training for? Pick one or two — the AI will weight
          the program toward your primary pick.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
          {GOAL_OPTIONS.map((g) => {
            const selected = goals.includes(g.value);
            return (
              <Pressable
                key={g.value}
                onPress={() => toggle(g.value)}
                android_ripple={null}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${g.label} goal`}
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              >
                <Badge variant={selected ? 'accent' : 'default'}>
                  {g.label}
                </Badge>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={goals.length === 0}
          onPress={onContinue}
        >
          Continue
        </Button>
      </View>
    </>
  );
}

function ScheduleStep({
  daysPerWeek,
  setDaysPerWeek,
  sessionMinutes,
  setSessionMinutes,
  onContinue,
}: {
  daysPerWeek: number;
  setDaysPerWeek: (n: number) => void;
  sessionMinutes: number;
  setSessionMinutes: (n: number) => void;
  onContinue: () => void;
}) {
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>Schedule.</Display>
        <BodySm className="mt-2">
          How often, and how long per session.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-5 gap-5">
        <View>
          <Label className="mb-2">Days per week</Label>
          <Stepper
            value={daysPerWeek}
            onChange={(v) => setDaysPerWeek(Math.round(v))}
            step={1}
            min={2}
            max={6}
            unit="days"
          />
        </View>
        <View>
          <Label className="mb-2">Session length</Label>
          <Stepper
            value={sessionMinutes}
            onChange={(v) => setSessionMinutes(Math.round(v))}
            step={15}
            min={20}
            max={120}
            unit="min"
          />
        </View>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <Button variant="primary" size="lg" fullWidth onPress={onContinue}>
          Continue
        </Button>
      </View>
    </>
  );
}

function EquipmentStep({
  equipment,
  setEquipment,
  onContinue,
}: {
  equipment: Equipment[];
  setEquipment: (e: Equipment[]) => void;
  onContinue: () => void;
}) {
  const toggle = (eq: Equipment) => {
    haptic.light();
    if (equipment.includes(eq)) {
      setEquipment(equipment.filter((x) => x !== eq));
    } else {
      setEquipment([...equipment, eq]);
    }
  };
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>Equipment.</Display>
        <BodySm className="mt-2">
          What do you have access to? The AI only picks lifts you can do.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
          {EQUIPMENT_PRESETS.map((eq) => {
            const selected = equipment.includes(eq);
            return (
              <Pressable
                key={eq}
                onPress={() => toggle(eq)}
                android_ripple={null}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={EQUIPMENT_LABELS[eq]}
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              >
                <Badge variant={selected ? 'accent' : 'default'}>
                  {EQUIPMENT_LABELS[eq]}
                </Badge>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={equipment.length === 0}
          onPress={onContinue}
        >
          Continue
        </Button>
      </View>
    </>
  );
}

function PhysicalStep({
  sex,
  setSex,
  age,
  setAge,
  heightCm,
  setHeightCm,
  weightKg,
  setWeightKg,
  weightUnit,
  onContinue,
}: {
  sex: Gender;
  setSex: (s: Gender) => void;
  age: number;
  setAge: (n: number) => void;
  heightCm: number;
  setHeightCm: (n: number) => void;
  weightKg: number;
  setWeightKg: (n: number) => void;
  weightUnit: 'kg' | 'lb';
  onContinue: () => void;
}) {
  const weightUser =
    weightUnit === 'lb' ? Math.round(kgToLb(weightKg) * 10) / 10 : weightKg;
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>You.</Display>
        <BodySm className="mt-2">
          Physical params help the AI calibrate intensity and ground
          strength-standards comparisons later. Skip any you'd rather not share.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-5 gap-5">
        <View>
          <Label className="mb-2">Sex (for strength standards)</Label>
          <SegmentedControl
            options={SEX_OPTIONS}
            value={sex}
            onChange={setSex}
            accessibilityLabel="Sex"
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
          <Label className="mb-2">{`Height ${weightUnit === 'lb' ? '(in)' : '(cm)'}`}</Label>
          {weightUnit === 'lb' ? (
            <Stepper
              value={Math.round(heightCm / 2.54)}
              onChange={(inches) => setHeightCm(Math.round(inches * 2.54))}
              step={1}
              min={40}
              max={96}
              unit="in"
            />
          ) : (
            <Stepper
              value={heightCm}
              onChange={(v) => setHeightCm(Math.round(v))}
              step={1}
              min={100}
              max={250}
              unit="cm"
            />
          )}
        </View>
        <View>
          <Label className="mb-2">Bodyweight</Label>
          <Stepper
            value={weightUser}
            onChange={(v) =>
              setWeightKg(weightUnit === 'lb' ? lbToKg(v) : v)
            }
            step={weightUnit === 'lb' ? 1 : 0.5}
            min={weightUnit === 'lb' ? 88 : 40}
            max={weightUnit === 'lb' ? 440 : 200}
            unit={weightUnit}
          />
        </View>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <Button variant="primary" size="lg" fullWidth onPress={onContinue}>
          Continue
        </Button>
      </View>
    </>
  );
}

function ExperienceStep({
  experience,
  setExperience,
  injuriesText,
  setInjuriesText,
  notes,
  setNotes,
  onContinue,
}: {
  experience: 'novice' | 'intermediate' | 'advanced';
  setExperience: (e: 'novice' | 'intermediate' | 'advanced') => void;
  injuriesText: string;
  setInjuriesText: (s: string) => void;
  notes: string;
  setNotes: (s: string) => void;
  onContinue: () => void;
}) {
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>History.</Display>
        <BodySm className="mt-2">
          The AI uses these to pick lift complexity and avoid stressing
          known injuries.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-5 gap-5">
        <View>
          <Label className="mb-2">Training experience</Label>
          <SegmentedControl
            options={EXPERIENCE_OPTIONS}
            value={experience}
            onChange={setExperience}
            accessibilityLabel="Experience"
          />
        </View>
        <View>
          <Label className="mb-2">Injuries (optional, comma-separated)</Label>
          <Input
            value={injuriesText}
            onChangeText={setInjuriesText}
            placeholder="e.g. lower back tweak, shoulder impingement"
            maxLength={200}
          />
        </View>
        <View>
          <Label className="mb-2">Anything else (optional)</Label>
          <Input
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g. compete in 75 kg class, prefer free weights"
            multiline
            numberOfLines={3}
            maxLength={300}
          />
        </View>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <Button variant="primary" size="lg" fullWidth onPress={onContinue}>
          Continue
        </Button>
      </View>
    </>
  );
}

function GlossaryStep({ onContinue }: { onContinue: () => void }) {
  const terms: { term: string; def: string }[] = [
    { term: 'Set / Rep', def: 'A rep is one repetition. A set is a group of consecutive reps.' },
    { term: '1RM', def: 'One-rep max — the most weight you can lift for a single clean rep.' },
    { term: 'RPE 1-10', def: 'Effort scale. RPE 8 = could have done 2 more reps if you had to. RPE 10 = absolute failure.' },
    { term: 'Working set', def: 'A real set at your target weight, not a warm-up.' },
    { term: 'MEV · MAV · MRV', def: 'Minimum effective · peak adaptive · max recoverable weekly sets per muscle (Renaissance Periodization). Stay between MEV and MRV.' },
    { term: 'Deload', def: 'A planned light week — usually ~20% load drop. Recovers fatigue without losing strength.' },
    { term: 'AMRAP · EMOM · Tabata', def: 'Workout structures: As Many Rounds As Possible / Every Minute On the Minute / 20 s work + 10 s rest × 8 rounds.' },
    { term: 'Active program', def: 'The program Anvil tracks you against right now. Visible on the Train tab.' },
    { term: 'Custom exercise', def: 'A lift you add yourself when the library is missing something — kept on your device.' },
    { term: 'BW', def: 'Bodyweight. Used as the load for unloaded movements like push-ups and pull-ups.' },
  ];
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>Words.</Display>
        <BodySm className="mt-2">
          Anvil uses a few training terms throughout the app. Two minutes here makes the rest of the app obvious.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-5 gap-3">
        {terms.map((t) => (
          <Card key={t.term} variant="default" className="p-3">
            <Label className="mb-1">{t.term}</Label>
            <BodySm>{t.def}</BodySm>
          </Card>
        ))}
        {/* Anchor to the in-app dictionary so the athlete knows this isn't
            the only place to look up terms — the full reference is one tap
            away under Tools whenever a Coach reply or screen uses a word
            they don't know. */}
        <Card variant="default" className="p-3 border-accent dark:border-d-accent">
          <Caption className="text-accent dark:text-d-accent mb-1">FULL DICTIONARY</Caption>
          <BodySm>
            These 10 are the essentials. Anvil ships a full searchable
            dictionary at{' '}
            <Label>Tools → Dictionary</Label> covering programming,
            hypertrophy, cardio, mobility, and Anvil-specific concepts.
          </BodySm>
        </Card>
        {/* Anchor to the Coach so the athlete knows there's always an
            in-app expert to fall back on — for training questions AND
            "how do I X" questions about Anvil itself. */}
        <Card variant="default" className="p-3 border-accent dark:border-d-accent">
          <Caption className="text-accent dark:text-d-accent mb-1">ASK THE COACH</Caption>
          <BodySm>
            Stuck on anything — a lift you've never tried, a stalled PR, a
            macro target, or even how a screen in Anvil works? The{' '}
            <Label>Coach</Label> tab knows the whole app and your training
            history. Open it and ask.
          </BodySm>
        </Card>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6">
        <Button variant="primary" size="lg" fullWidth onPress={onContinue}>
          Got it
        </Button>
      </View>
    </>
  );
}

function GenerateStep({
  generating,
  generationError,
  onGenerate,
  onPickBundled,
  onSkipAndFinish,
  hasKey,
  onboardingCanRun,
}: {
  generating: boolean;
  generationError: string | null;
  onGenerate: () => void;
  onPickBundled: () => void;
  onSkipAndFinish: () => void;
  hasKey: boolean;
  onboardingCanRun: boolean;
}) {
  const aiBlocked = !hasKey || !onboardingCanRun;
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Display>Ready.</Display>
        <BodySm className="mt-2">
          Generate your starter program. The AI uses everything you just
          shared to pick lifts and rep schemes that fit you.
        </BodySm>
      </View>
      <Rule weight="thick" />

      {generating ? (
        <View className="px-5 py-12 items-center">
          <ActivityIndicator size="large" />
          <Body className="mt-4">Designing your program…</Body>
          <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
            ~15-25 seconds. The AI picks lifts from your equipment list.
          </Caption>
        </View>
      ) : (
        <View className="px-5 py-6 gap-3">
          {!hasKey && (
            <Card variant="default" className="p-4 mb-2">
              <Caption className="text-accent mb-1">AI UNAVAILABLE</Caption>
              <BodySm>
                Onboarding AI isn't configured in this build. We'll pick
                the best-matching built-in program for you instead — you
                can always switch later.
              </BodySm>
            </Card>
          )}
          {hasKey && !onboardingCanRun && (
            <Card variant="default" className="p-4 mb-2">
              <Caption className="text-accent mb-1">AI CAP REACHED</Caption>
              <BodySm>
                You've used the shared onboarding AI cap on this device.
                Use the auto-pick instead, or add your own Gemini key in
                Settings.
              </BodySm>
            </Card>
          )}
          {generationError && (
            <Card variant="default" className="p-4 mb-2">
              <Caption className="text-accent mb-1">COULDN'T GENERATE</Caption>
              <BodySm>{generationError}</BodySm>
            </Card>
          )}
          {!aiBlocked && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              hapticOnPress="heavy"
              onPress={onGenerate}
            >
              Generate my program
            </Button>
          )}
          <Button
            variant={aiBlocked ? 'primary' : 'secondary'}
            size={aiBlocked ? 'lg' : undefined}
            fullWidth
            hapticOnPress="medium"
            onPress={onPickBundled}
          >
            {aiBlocked ? 'Auto-pick a built-in program' : 'Pick a built-in instead'}
          </Button>
          <Button variant="secondary" fullWidth hapticOnPress="light" onPress={onSkipAndFinish}>
            Skip — I'll pick one later
          </Button>
        </View>
      )}
    </>
  );
}
