import React, { useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';
import { Screen } from '@/components/layout/Screen';
import {
  BodySm,
  Button,
  Caption,
  CloseButton,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
  Stepper,
  Input,
  SegmentedControl,
} from '@/components/ui';
import { useBody, isoDate, type SorenessLevel } from '@/lib/store/body';
import { useSettings } from '@/lib/settings';
import { kgToLb, lbToKg } from '@/lib/units';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

const READINESS_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: '3', label: '3' },
  { value: '5', label: '5' },
  { value: '7', label: '7' },
  { value: '9', label: '9' },
  { value: '10', label: '10' },
];

/** Body-highlighter slugs we expose for soreness tracking. */
const SORENESS_SLUGS: Slug[] = [
  'chest',
  'biceps',
  'triceps',
  'deltoids',
  'abs',
  'obliques',
  'upper-back',
  'lower-back',
  'trapezius',
  'forearm',
  'quadriceps',
  'hamstring',
  'gluteal',
  'calves',
  'adductors',
];

/**
 * Human-readable label for each soreness slug we expose.
 *
 * `Partial<Record<Slug, string>>` because react-native-body-highlighter
 * defines many more slugs (head, neck, ankles, feet, etc.) that Anvil
 * intentionally doesn't track for soreness — only the lifter-relevant
 * muscle groups in SORENESS_SLUGS above. Anything outside that list
 * falls back to title-casing the slug at render time.
 */
const SLUG_LABELS: Partial<Record<Slug, string>> = {
  chest: 'Chest',
  biceps: 'Biceps',
  triceps: 'Triceps',
  deltoids: 'Delts',
  abs: 'Abs',
  obliques: 'Obliques',
  'upper-back': 'Upper Back',
  'lower-back': 'Lower Back',
  trapezius: 'Traps',
  forearm: 'Forearms',
  quadriceps: 'Quads',
  hamstring: 'Hamstrings',
  gluteal: 'Glutes',
  calves: 'Calves',
  adductors: 'Adductors',
};

function labelFor(slug: Slug): string {
  return SLUG_LABELS[slug] ?? slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

const LEVEL_LABELS: Record<SorenessLevel | 'none', string> = {
  none: 'none',
  1: 'slight',
  2: 'moderate',
  3: 'severe',
};

export default function CheckinScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);

  const today = isoDate();
  const existing = useBody((s) => s.checkins[today]);
  const saveCheckin = useBody((s) => s.saveCheckin);

  const [bodyweightKg, setBodyweightKg] = useState<number>(
    existing?.bodyweightKg ?? 75,
  );
  const [logWeight, setLogWeight] = useState<boolean>(existing?.bodyweightKg !== undefined);
  const [sleepHours, setSleepHours] = useState<number>(existing?.sleepHours ?? 7.5);
  const [logSleep, setLogSleep] = useState<boolean>(existing?.sleepHours !== undefined);
  const [readiness, setReadiness] = useState<string>(
    existing?.readiness !== undefined ? String(existing.readiness) : '7',
  );
  const [logReadiness, setLogReadiness] = useState<boolean>(existing?.readiness !== undefined);
  const [soreness, setSoreness] = useState<Record<string, SorenessLevel>>(
    () => (existing?.soreness as Record<string, SorenessLevel>) ?? {},
  );
  const [notes, setNotes] = useState<string>(existing?.notes ?? '');

  // Body highlighter data — derive from soreness state
  const bodyData: ExtendedBodyPart[] = Object.entries(soreness).map(([slug, intensity]) => ({
    slug: slug as Slug,
    intensity,
  }));

  const cycleSoreness = (slug: Slug) => {
    haptic.selection();
    setSoreness((prev) => {
      const cur = prev[slug];
      const next: SorenessLevel | undefined =
        cur === undefined ? 1 : cur === 1 ? 2 : cur === 2 ? 3 : undefined;
      const out = { ...prev };
      if (next === undefined) delete out[slug];
      else out[slug] = next;
      return out;
    });
  };

  const onSave = () => {
    haptic.success();
    saveCheckin({
      date: today,
      bodyweightKg: logWeight ? bodyweightKg : undefined,
      sleepHours: logSleep ? sleepHours : undefined,
      readiness: logReadiness ? Number(readiness) : undefined,
      soreness: Object.keys(soreness).length > 0 ? soreness : undefined,
      notes: notes.trim() ? notes.trim() : undefined,
    });
    router.back();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Daily check-in</Caption>
        <CloseButton />
      </View>
      <Rule />

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-6 pb-4">
          <Display>Check-in.</Display>
          <BodySm className="mt-2">
            30 seconds. All fields optional — log what you actually measured.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Bodyweight */}
        <View className="px-5 py-5 gap-3">
          <View className="flex-row items-baseline justify-between">
            <Heading2>Bodyweight</Heading2>
            <ToggleChip on={logWeight} setOn={setLogWeight} label="Log" />
          </View>
          {logWeight && (
            <Stepper
              label={`Weight (${weightUnit})`}
              value={
                weightUnit === 'lb'
                  ? Math.round(kgToLb(bodyweightKg) * 10) / 10
                  : bodyweightKg
              }
              onChange={(v) =>
                setBodyweightKg(weightUnit === 'lb' ? lbToKg(v) : v)
              }
              step={weightUnit === 'lb' ? 0.2 : 0.1}
              min={weightUnit === 'lb' ? 44 : 20}
              max={weightUnit === 'lb' ? 660 : 300}
              unit={weightUnit}
            />
          )}
        </View>

        <Rule />

        {/* Sleep */}
        <View className="px-5 py-5 gap-3">
          <View className="flex-row items-baseline justify-between">
            <Heading2>Sleep</Heading2>
            <ToggleChip on={logSleep} setOn={setLogSleep} label="Log" />
          </View>
          {logSleep && (
            <Stepper
              label="Hours"
              value={sleepHours}
              onChange={setSleepHours}
              step={0.25}
              min={0}
              max={14}
              unit="h"
            />
          )}
        </View>

        <Rule />

        {/* Readiness */}
        <View className="px-5 py-5 gap-3">
          <View className="flex-row items-baseline justify-between">
            <Heading2>Readiness</Heading2>
            <ToggleChip on={logReadiness} setOn={setLogReadiness} label="Log" />
          </View>
          {logReadiness && (
            <SegmentedControl
              options={READINESS_OPTIONS}
              value={readiness}
              onChange={setReadiness}
              accessibilityLabel="Readiness 1-10"
            />
          )}
        </View>

        <Rule />

        {/* Soreness section.
            The body diagram is VISUAL ONLY — colored regions show your
            current selection but tapping the diagram is intentionally
            disabled. react-native-body-highlighter's onBodyPartPress
            doesn't reliably fire on every muscle path on Android, and
            small muscles (biceps, forearms, calves) had ~10pt tap targets
            even at 1.5× scale on web. The muscle chip grid below is the
            actual interaction: 44pt tap targets, color-coded by intensity,
            speaks state to TalkBack. Cross-platform and works in all
            screen sizes. */}
        <View className="px-5 py-5 gap-3">
          <Heading2>Soreness</Heading2>
          <BodySm className="text-muted-fg dark:text-d-muted-fg">
            Tap a muscle chip below to cycle: none → slight → moderate → severe → none. The diagram updates to match.
          </BodySm>

          {/* Diagrams are visual-only now — selection lives in the chip
              grid below — so we can compact the layout horizontally again.
              Side-by-side at scale 1.0 reads as a single anatomical preview
              card; the chips immediately below it become the primary
              interaction surface. */}
          <View className="flex-row items-start justify-around mt-2 py-2 gap-4" pointerEvents="none">
            <View className="items-center">
              <Body
                data={bodyData}
                gender="male"
                side="front"
                scale={1.0}
                colors={[colors.warning, colors.accent, colors.destructive]}
                border={colors.fg}
              />
              <Caption className="mt-2">Front</Caption>
            </View>
            <View className="items-center">
              <Body
                data={bodyData}
                gender="male"
                side="back"
                scale={1.0}
                colors={[colors.warning, colors.accent, colors.destructive]}
                border={colors.fg}
              />
              <Caption className="mt-2">Back</Caption>
            </View>
          </View>

          {/* Muscle chip grid — the actual interaction. */}
          <View className="mt-4">
            <Label className="mb-3 text-muted-fg dark:text-d-muted-fg">Muscle groups</Label>
            <View className="flex-row flex-wrap gap-2">
              {SORENESS_SLUGS.map((slug) => {
                const level = soreness[slug];
                const bg = !level
                  ? 'transparent'
                  : level === 1
                    ? colors.warning
                    : level === 2
                      ? colors.accent
                      : colors.destructive;
                // Warning is bright (high-luminance) so dark text reads;
                // accent + destructive are mid/low-luminance so the cream
                // page color (`bg`) reads as a light foreground.
                const textColor = !level || level === 1 ? colors.fg : colors.bg;
                const stateLabel = LEVEL_LABELS[level ?? 'none'];
                return (
                  <Pressable
                    key={slug}
                    onPress={() => cycleSoreness(slug)}
                    android_ripple={null}
                    accessibilityRole="button"
                    accessibilityLabel={`${labelFor(slug)} soreness, ${stateLabel}, double-tap to cycle`}
                    accessibilityState={{ selected: Boolean(level) }}
                    style={{ backgroundColor: bg, borderColor: colors.fg }}
                    className="border-2 px-3 py-2 min-h-[44px] min-w-[96px] flex-row items-center justify-between gap-2"
                  >
                    <Label style={{ color: textColor }}>{labelFor(slug)}</Label>
                    {level ? (
                      <NumMono style={{ color: textColor }}>{level}</NumMono>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <Rule />

        {/* Notes */}
        <View className="px-5 py-5">
          <Heading2 className="mb-3">Notes</Heading2>
          <Input
            value={notes}
            onChangeText={setNotes}
            placeholder="Any caveats — bad sleep, stress, etc."
            multiline
            numberOfLines={3}
            accessibilityLabel="Notes"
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
            Save check-in
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );

  // Compose ignored on cycleSoreness so SORENESS_SLUGS isn't tree-shaken from
  // type-checking even if we later restrict the highlighter input set.
  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
  SORENESS_SLUGS;
}

function ToggleChip({
  on,
  setOn,
  label,
}: {
  on: boolean;
  setOn: (v: boolean) => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={() => {
        haptic.selection();
        setOn(!on);
      }}
      android_ripple={null}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${label}, ${on ? 'on' : 'off'}`}
      hitSlop={{ top: 11, bottom: 11, left: 8, right: 8 }}
      className={`px-4 py-2 min-h-[44px] min-w-[56px] items-center justify-center border-2 ${
        on ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg' : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
      }`}
    >
      <Label className={on ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
        {on ? 'On' : 'Off'}
      </Label>
    </Pressable>
  );
}
