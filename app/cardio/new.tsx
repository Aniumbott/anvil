import React, { useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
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
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { CARDIO_SPORT_LABELS, useCardio, type CardioSport } from '@/lib/store/cardio';
import { useSettings } from '@/lib/settings';
import { miToKm } from '@/lib/units';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

const SPORT_OPTIONS: ReadonlyArray<{ value: CardioSport; label: string }> = [
  { value: 'run', label: CARDIO_SPORT_LABELS.run },
  { value: 'cycle', label: CARDIO_SPORT_LABELS.cycle },
  { value: 'row', label: CARDIO_SPORT_LABELS.row },
  { value: 'walk', label: CARDIO_SPORT_LABELS.walk },
];
const SPORT_OPTIONS_2: ReadonlyArray<{ value: CardioSport; label: string }> = [
  { value: 'hiit', label: CARDIO_SPORT_LABELS.hiit },
  { value: 'circuit', label: CARDIO_SPORT_LABELS.circuit },
];

export default function CardioNewScreen() {
  const router = useRouter();
  const colors = useColors();
  const distanceUnit = useSettings((s) => s.units.distance);
  const log = useCardio((s) => s.log);

  const [sport, setSport] = useState<CardioSport>('run');
  const [minutes, setMinutes] = useState<number>(30);
  const [distance, setDistance] = useState<number>(5);
  const [logDistance, setLogDistance] = useState<boolean>(true);
  const [avgHr, setAvgHr] = useState<number>(140);
  const [logHr, setLogHr] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');

  const distanceMeters = logDistance
    ? distanceUnit === 'mi'
      ? miToKm(distance) * 1000
      : distance * 1000
    : undefined;

  const onSave = () => {
    haptic.success();
    log({
      sport,
      startedAt: Date.now() - minutes * 60 * 1000,
      durationSeconds: Math.round(minutes * 60),
      distanceMeters,
      avgHr: logHr ? avgHr : undefined,
      notes: notes.trim() ? notes.trim() : undefined,
    });
    router.back();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Log cardio session</Caption>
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
          <Display>Cardio.</Display>
          <BodySm className="mt-2">
            Manual entry — duration in minutes, distance optional, HR optional.
          </BodySm>
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-5 gap-3">
          <Heading2>Sport</Heading2>
          <SegmentedControl
            options={SPORT_OPTIONS}
            value={SPORT_OPTIONS.find((o) => o.value === sport) ? sport : 'run'}
            onChange={(v) => setSport(v as CardioSport)}
            accessibilityLabel="Cardio sport row 1"
          />
          <SegmentedControl
            options={SPORT_OPTIONS_2}
            value={SPORT_OPTIONS_2.find((o) => o.value === sport) ? sport : 'hiit'}
            onChange={(v) => setSport(v as CardioSport)}
            accessibilityLabel="Cardio sport row 2"
          />
        </View>

        <Rule />

        <View className="px-5 py-5 gap-3">
          <Heading2>Duration</Heading2>
          <Stepper
            value={minutes}
            onChange={(v) => setMinutes(Math.max(1, Math.round(v)))}
            step={5}
            min={1}
            max={300}
            unit="min"
          />
        </View>

        <Rule />

        <View className="px-5 py-5 gap-3">
          <View className="flex-row items-baseline justify-between">
            <Heading2>Distance</Heading2>
            <Pressable
              onPress={() => {
                haptic.selection();
                setLogDistance((v) => !v);
              }}
              android_ripple={null}
              accessibilityRole="switch"
              accessibilityState={{ checked: logDistance }}
              className={`px-3 py-1 border-2 ${
                logDistance
                  ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg'
                  : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
              }`}
            >
              <Label className={logDistance ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
                {logDistance ? 'On' : 'Off'}
              </Label>
            </Pressable>
          </View>
          {logDistance && (
            <Stepper
              value={distance}
              onChange={setDistance}
              step={0.25}
              min={0}
              max={500}
              unit={distanceUnit}
            />
          )}
        </View>

        <Rule />

        <View className="px-5 py-5 gap-3">
          <View className="flex-row items-baseline justify-between">
            <Heading2>Avg HR</Heading2>
            <Pressable
              onPress={() => {
                haptic.selection();
                setLogHr((v) => !v);
              }}
              android_ripple={null}
              accessibilityRole="switch"
              accessibilityState={{ checked: logHr }}
              className={`px-3 py-1 border-2 ${
                logHr ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg' : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
              }`}
            >
              <Label className={logHr ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
                {logHr ? 'On' : 'Off'}
              </Label>
            </Pressable>
          </View>
          {logHr && (
            <Stepper
              value={avgHr}
              onChange={(v) => setAvgHr(Math.round(v))}
              step={1}
              min={40}
              max={220}
              unit="bpm"
            />
          )}
        </View>

        <Rule />

        <View className="px-5 py-5">
          <Heading2 className="mb-3">Notes</Heading2>
          <Input
            value={notes}
            onChangeText={setNotes}
            placeholder="Hill repeats, easy zone 2, etc."
            multiline
            numberOfLines={2}
            accessibilityLabel="Cardio notes"
          />
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-6 gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            hapticOnPress="success"
            onPress={onSave}
          >
            Save session
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}
