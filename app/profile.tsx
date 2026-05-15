import React, { useEffect, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Button,
  Caption,
  Display,
  Heading2,
  Input,
  Label,
  Rule,
  SegmentedControl,
  Stepper,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useProfile, ageFromDob, type Gender } from '@/lib/store/profile';
import { useSettings } from '@/lib/settings';
import { formatHeight } from '@/lib/units';

const GENDER_OPTIONS: ReadonlyArray<{ value: Gender; label: string }> = [
  { value: 'male', label: 'M' },
  { value: 'female', label: 'F' },
  { value: 'non-binary', label: 'NB' },
  { value: 'prefer-not-to-say', label: 'NA' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();
  const stored = useProfile((s) => s.profile);
  const setProfile = useProfile((s) => s.setProfile);
  const weightUnit = useSettings((s) => s.units.weight);

  const [displayName, setDisplayName] = useState(stored.displayName ?? '');
  const [dob, setDob] = useState(stored.dob ?? '');
  const [gender, setGender] = useState<Gender | undefined>(stored.gender);
  const [heightCm, setHeightCm] = useState<number>(stored.heightCm ?? 175);
  const [logHeight, setLogHeight] = useState<boolean>(stored.heightCm !== undefined);
  const [ethnicity, setEthnicity] = useState(stored.ethnicity ?? '');
  const [trainingYears, setTrainingYears] = useState<number>(stored.trainingYears ?? 1);
  const [logTrainingYears, setLogTrainingYears] = useState<boolean>(
    stored.trainingYears !== undefined,
  );
  const [injuriesText, setInjuriesText] = useState((stored.injuries ?? []).join(', '));
  const [notes, setNotes] = useState(stored.notes ?? '');

  // Hydrate when store mutates externally
  useEffect(() => {
    setDisplayName(stored.displayName ?? '');
    setDob(stored.dob ?? '');
    setGender(stored.gender);
    setHeightCm(stored.heightCm ?? 175);
    setLogHeight(stored.heightCm !== undefined);
    setEthnicity(stored.ethnicity ?? '');
    setTrainingYears(stored.trainingYears ?? 1);
    setLogTrainingYears(stored.trainingYears !== undefined);
    setInjuriesText((stored.injuries ?? []).join(', '));
    setNotes(stored.notes ?? '');
  }, [stored]);

  const computedAge = ageFromDob(dob.trim() || undefined);

  const onSave = () => {
    haptic.success();
    setProfile({
      displayName: displayName.trim() || undefined,
      dob: dob.trim() || undefined,
      gender,
      heightCm: logHeight ? heightCm : undefined,
      ethnicity: ethnicity.trim() || undefined,
      trainingYears: logTrainingYears ? trainingYears : undefined,
      injuries: injuriesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      notes: notes.trim() || undefined,
    });
    toast.show({ kind: 'success', message: 'Profile saved.' });
    router.back();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Profile · physical parameters</Caption>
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
          <Display>Profile.</Display>
          <BodySm className="mt-2">
            All fields are optional. The Coach uses these to ground its answers in your
            actual body — height, age, gender, history. Stored on this device only.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Identity */}
        <View className="px-5 py-5 gap-4">
          <Heading2>Identity</Heading2>
          <Input
            label="Display name"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="What should the coach call you?"
            accessibilityLabel="Display name"
          />
          <View className="flex-row items-baseline justify-between">
            <Label>Gender</Label>
            {gender && (
              <Pressable
                onPress={() => {
                  haptic.light();
                  setGender(undefined);
                }}
                android_ripple={null}
                accessibilityRole="button"
                accessibilityLabel="Clear gender"
              >
                <Caption className="text-muted-fg dark:text-d-muted-fg">clear</Caption>
              </Pressable>
            )}
          </View>
          <SegmentedControl
            options={GENDER_OPTIONS}
            value={gender ?? 'prefer-not-to-say'}
            onChange={(v) => setGender(v as Gender)}
            accessibilityLabel="Gender"
          />
        </View>

        <Rule />

        {/* Physical */}
        <View className="px-5 py-5 gap-4">
          <Heading2>Physical</Heading2>
          <Input
            label="Date of birth (YYYY-MM-DD)"
            value={dob}
            onChangeText={setDob}
            placeholder="1995-08-12"
            autoCapitalize="none"
            autoCorrect={false}
            helper={
              computedAge !== undefined ? `Computed age: ${computedAge}` : 'Used to derive age.'
            }
            accessibilityLabel="Date of birth"
          />

          <View className="flex-row items-baseline justify-between mt-2">
            <Label>Height</Label>
            <Pressable
              onPress={() => {
                haptic.selection();
                setLogHeight((v) => !v);
              }}
              android_ripple={null}
              accessibilityRole="switch"
              accessibilityState={{ checked: logHeight }}
              className={`px-3 py-1 border-2 ${
                logHeight
                  ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg'
                  : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
              }`}
            >
              <Label className={logHeight ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
                {logHeight ? 'On' : 'Off'}
              </Label>
            </Pressable>
          </View>
          {logHeight && (
            weightUnit === 'lb' ? (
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
                onChange={setHeightCm}
                step={1}
                min={100}
                max={250}
                unit="cm"
              />
            )
          )}
        </View>

        <Rule />

        {/* Training */}
        <View className="px-5 py-5 gap-4">
          <Heading2>Training</Heading2>

          <View className="flex-row items-baseline justify-between">
            <Label>Years training</Label>
            <Pressable
              onPress={() => {
                haptic.selection();
                setLogTrainingYears((v) => !v);
              }}
              android_ripple={null}
              accessibilityRole="switch"
              accessibilityState={{ checked: logTrainingYears }}
              className={`px-3 py-1 border-2 ${
                logTrainingYears
                  ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg'
                  : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
              }`}
            >
              <Label
                className={logTrainingYears ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}
              >
                {logTrainingYears ? 'On' : 'Off'}
              </Label>
            </Pressable>
          </View>
          {logTrainingYears && (
            <Stepper
              value={trainingYears}
              onChange={(v) => setTrainingYears(Math.max(0, Math.round(v)))}
              step={1}
              min={0}
              max={50}
              unit="yrs"
            />
          )}

          <Input
            label="Known injuries / sensitivities"
            value={injuriesText}
            onChangeText={setInjuriesText}
            placeholder="left knee, lower back, right shoulder"
            helper="Comma-separated. The coach factors these into recommendations."
            accessibilityLabel="Injuries"
            multiline
            numberOfLines={2}
          />
        </View>

        <Rule />

        {/* Optional / context */}
        <View className="px-5 py-5 gap-4">
          <Heading2>For the coach</Heading2>
          <Input
            label="Ethnicity (optional)"
            value={ethnicity}
            onChangeText={setEthnicity}
            placeholder="south asian, east asian, white, black, hispanic, mixed, etc."
            helper="Used only to inform population-level strength baselines if relevant."
            accessibilityLabel="Ethnicity"
          />
          <Input
            label="Notes"
            value={notes}
            onChangeText={setNotes}
            placeholder="Compete in 75kg class. Powerlifting focus. Prefer free weights."
            multiline
            numberOfLines={3}
            helper="Free-form context the coach can read each chat."
            accessibilityLabel="Profile notes"
          />
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-6 gap-3">
          <View className="flex-row gap-2 flex-wrap">
            {gender && <Badge>{gender.toUpperCase()}</Badge>}
            {computedAge !== undefined && <Badge>{`${computedAge} yrs`}</Badge>}
            {logHeight && <Badge>{formatHeight(heightCm, weightUnit)}</Badge>}
            {logTrainingYears && <Badge>{`${trainingYears} yrs lifting`}</Badge>}
          </View>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            hapticOnPress="success"
            onPress={onSave}
          >
            Save profile
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}
