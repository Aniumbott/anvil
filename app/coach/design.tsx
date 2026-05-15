import React, { useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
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
  Input,
  Label,
  NumMono,
  Rule,
  SegmentedControl,
  Stepper,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { designProgram, generatedProgramToProgram } from '@/lib/agent/designProgram';
import { errorToMessage } from '@/lib/agent/types';
import { usePrograms } from '@/lib/store/programs';
import { useProfile } from '@/lib/store/profile';
import { useSettings } from '@/lib/settings';
import type { Equipment, ProgramGoal } from '@/lib/types';
import { EQUIPMENT_LABELS } from '@/lib/types';
import { getExercise } from '@/lib/exerciseDb';

const GOAL_OPTIONS: ReadonlyArray<{ value: ProgramGoal; label: string }> = [
  { value: 'strength', label: 'Strength' },
  { value: 'hypertrophy', label: 'Mass' },
  { value: 'conditioning', label: 'Cond.' },
  { value: 'general', label: 'General' },
];
const DAYS_OPTIONS: ReadonlyArray<{ value: '3' | '4' | '5' | '6'; label: string }> = [
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
];
const EXPERIENCE_OPTIONS: ReadonlyArray<{ value: 'novice' | 'intermediate' | 'advanced'; label: string }> = [
  { value: 'novice', label: 'Novice' },
  { value: 'intermediate', label: 'Inter.' },
  { value: 'advanced', label: 'Adv.' },
];
const EQUIPMENT_PICKER: Equipment[] = [
  'barbell',
  'dumbbells',
  'machines',
  'cables',
  'bodyweight',
  'pull-up-bar',
  'kettlebells',
  'ez-bar',
  'bands',
];

export default function DesignProgramScreen() {
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();
  const addSavedProgram = usePrograms((s) => s.addSavedProgram);
  const setActive = usePrograms((s) => s.setActive);
  const profileTrainingYears = useProfile((s) => s.profile.trainingYears);
  useSettings((s) => s.units.weight);

  const [goal, setGoal] = useState<ProgramGoal>('hypertrophy');
  const [days, setDays] = useState<'3' | '4' | '5' | '6'>('4');
  const [sessionMinutes, setSessionMinutes] = useState(60);
  const [experience, setExperience] = useState<'novice' | 'intermediate' | 'advanced'>(
    profileTrainingYears !== undefined
      ? profileTrainingYears < 1
        ? 'novice'
        : profileTrainingYears < 3
          ? 'intermediate'
          : 'advanced'
      : 'intermediate',
  );
  const [equipment, setEquipment] = useState<Equipment[]>(['barbell', 'dumbbells', 'cables']);
  const [notes, setNotes] = useState('');

  const [working, setWorking] = useState(false);
  const [preview, setPreview] = useState<ReturnType<typeof generatedProgramToProgram> | null>(null);

  const toggleEquip = (eq: Equipment) => {
    haptic.selection();
    setEquipment((prev) => (prev.includes(eq) ? prev.filter((x) => x !== eq) : [...prev, eq]));
  };

  const onGenerate = async () => {
    if (equipment.length === 0) {
      toast.show({ kind: 'warning', message: 'Pick at least one piece of equipment.' });
      return;
    }
    setWorking(true);
    haptic.heavy();
    const result = await designProgram({
      goal,
      daysPerWeek: Number(days) as 3 | 4 | 5 | 6,
      sessionMinutes,
      equipment,
      experience,
      notes: notes.trim() || undefined,
    });
    setWorking(false);
    if (!result.ok) {
      haptic.error();
      toast.show({ kind: 'error', message: errorToMessage(result.error) });
      return;
    }
    haptic.success();
    setPreview(generatedProgramToProgram(result.value));
  };

  const onAccept = () => {
    if (!preview) return;
    addSavedProgram(preview);
    setActive(preview.id);
    haptic.success();
    toast.show({
      kind: 'success',
      message: `Saved & set "${preview.name}" as your active program.`,
    });
    router.replace('/programs' as never);
  };

  const onDiscard = () => {
    setPreview(null);
    haptic.medium();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Coach · Design a program</Caption>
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
        {preview ? (
          <PreviewBlock preview={preview} onAccept={onAccept} onDiscard={onDiscard} />
        ) : (
          <>
            <View className="px-5 pt-6 pb-4">
              <Display>Design.</Display>
              <BodySm className="mt-2">
                Answer five questions. Coach generates a full multi-workout program grounded in your
                profile and equipment.
              </BodySm>
            </View>

            <Rule weight="thick" />

            <View className="px-5 py-5 gap-4">
              <Heading2>Goal</Heading2>
              <SegmentedControl
                options={GOAL_OPTIONS}
                value={goal}
                onChange={(v) => setGoal(v as ProgramGoal)}
                accessibilityLabel="Goal"
              />
            </View>

            <Rule />

            <View className="px-5 py-5 gap-4">
              <Heading2>Days per week</Heading2>
              <SegmentedControl
                options={DAYS_OPTIONS}
                value={days}
                onChange={setDays}
                accessibilityLabel="Days per week"
              />
            </View>

            <Rule />

            <View className="px-5 py-5 gap-3">
              <Heading2>Session length</Heading2>
              <Stepper value={sessionMinutes} onChange={(v) => setSessionMinutes(Math.round(v))} step={15} min={20} max={150} unit="min" />
            </View>

            <Rule />

            <View className="px-5 py-5 gap-4">
              <Heading2>Experience</Heading2>
              <SegmentedControl
                options={EXPERIENCE_OPTIONS}
                value={experience}
                onChange={(v) => setExperience(v as 'novice' | 'intermediate' | 'advanced')}
                accessibilityLabel="Experience"
              />
            </View>

            <Rule />

            <View className="px-5 py-5 gap-3">
              <Heading2>Equipment</Heading2>
              <BodySm className="text-muted-fg dark:text-d-muted-fg">Tap to toggle.</BodySm>
              <View className="flex-row flex-wrap gap-2">
                {EQUIPMENT_PICKER.map((eq) => {
                  const on = equipment.includes(eq);
                  return (
                    <Pressable
                      key={eq}
                      onPress={() => toggleEquip(eq)}
                      android_ripple={null}
                      accessibilityRole="switch"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={EQUIPMENT_LABELS[eq]}
                      className={`px-3 py-1.5 border-2 ${
                        on
                          ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg'
                          : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
                      }`}
                    >
                      <Label className={on ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
                        {EQUIPMENT_LABELS[eq]}
                      </Label>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Rule />

            <View className="px-5 py-5">
              <Input
                label="Notes (optional)"
                value={notes}
                onChangeText={setNotes}
                placeholder="Shoulder weak. Focus on posterior chain. Compete in 75kg class."
                multiline
                numberOfLines={3}
                accessibilityLabel="Notes for the coach"
              />
            </View>

            <Rule weight="thick" />

            <View className="px-5 py-6">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                loading={working}
                disabled={working}
                hapticOnPress={null}
                onPress={onGenerate}
              >
                {working ? 'Coach is designing…' : 'Generate program ▸'}
              </Button>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

function PreviewBlock({
  preview,
  onAccept,
  onDiscard,
}: {
  preview: ReturnType<typeof generatedProgramToProgram>;
  onAccept: () => void;
  onDiscard: () => void;
}) {
  return (
    <>
      <View className="px-5 pt-6 pb-4">
        <Caption>Preview</Caption>
        <Display className="mt-1">{preview.name}</Display>
        <Body className="mt-3 text-muted-fg dark:text-d-muted-fg">{preview.description}</Body>
        <View className="mt-4 flex-row flex-wrap gap-2">
          <Badge>{`${preview.daysPerWeek} d/wk`}</Badge>
          <Badge>{preview.level}</Badge>
          {preview.goals.map((g) => (
            <Badge key={g}>{g}</Badge>
          ))}
        </View>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-5">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Workouts</Heading2>
          <NumMono className="text-muted-fg dark:text-d-muted-fg">{preview.workouts.length}</NumMono>
        </View>

        {preview.workouts.map((w, i) => (
          <Card key={w.id} variant="default" className="p-4 mb-3">
            <View className="flex-row items-baseline justify-between mb-2">
              <View className="flex-row items-baseline gap-2 flex-1">
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {String(i + 1).padStart(2, '0')}
                </NumMono>
                <Label>{w.dayLabel}</Label>
              </View>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">
                {`${w.exercises.length} ex`}
              </NumMono>
            </View>
            <Body className="text-muted-fg dark:text-d-muted-fg mb-3">{w.name}</Body>
            <View className="gap-1.5">
              {w.exercises.map((ex, j) => {
                const def = getExercise(ex.exerciseRef);
                return (
                  <View key={`${ex.exerciseRef}-${j}`} className="flex-row items-baseline">
                    <NumMono className="text-muted-fg dark:text-d-muted-fg w-6">
                      {String(j + 1).padStart(2, '0')}
                    </NumMono>
                    <Body className="flex-1" numberOfLines={1}>
                      {def?.name ?? ex.exerciseRef}
                    </Body>
                    <NumMono>{`${ex.sets} × ${ex.reps}`}</NumMono>
                  </View>
                );
              })}
            </View>
          </Card>
        ))}
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-6 gap-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          hapticOnPress="success"
          onPress={onAccept}
        >
          Save & set active
        </Button>
        <Button variant="secondary" fullWidth hapticOnPress="medium" onPress={onDiscard}>
          Regenerate
        </Button>
      </View>
    </>
  );
}
