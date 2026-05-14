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
  Rule,
  Stepper,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useBody, isoMonth } from '@/lib/store/body';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

type MeasurementField = {
  key: 'chestCm' | 'waistCm' | 'hipsCm' | 'leftArmCm' | 'rightArmCm' | 'leftThighCm' | 'rightThighCm' | 'leftCalfCm' | 'rightCalfCm';
  label: string;
};

const FIELDS: MeasurementField[] = [
  { key: 'chestCm', label: 'Chest (cm)' },
  { key: 'waistCm', label: 'Waist (cm)' },
  { key: 'hipsCm', label: 'Hips (cm)' },
  { key: 'leftArmCm', label: 'Left arm (cm)' },
  { key: 'rightArmCm', label: 'Right arm (cm)' },
  { key: 'leftThighCm', label: 'Left thigh (cm)' },
  { key: 'rightThighCm', label: 'Right thigh (cm)' },
  { key: 'leftCalfCm', label: 'Left calf (cm)' },
  { key: 'rightCalfCm', label: 'Right calf (cm)' },
];

export default function MeasurementsScreen() {
  const router = useRouter();
  const colors = useColors();
  const ym = isoMonth();
  const existing = useBody((s) => s.measurements[ym]);
  const save = useBody((s) => s.saveMeasurements);

  const [values, setValues] = useState<Record<string, number | undefined>>(() => {
    if (!existing) return {};
    return FIELDS.reduce<Record<string, number | undefined>>((acc, f) => {
      acc[f.key] = existing[f.key];
      return acc;
    }, {});
  });
  const [bodyFat, setBodyFat] = useState<number | undefined>(existing?.bodyFatPct);
  const [logBf, setLogBf] = useState(existing?.bodyFatPct !== undefined);

  const onSave = () => {
    haptic.success();
    save({
      yearMonth: ym,
      chestCm: values.chestCm,
      waistCm: values.waistCm,
      hipsCm: values.hipsCm,
      leftArmCm: values.leftArmCm,
      rightArmCm: values.rightArmCm,
      leftThighCm: values.leftThighCm,
      rightThighCm: values.rightThighCm,
      leftCalfCm: values.leftCalfCm,
      rightCalfCm: values.rightCalfCm,
      bodyFatPct: logBf ? bodyFat : undefined,
    });
    router.back();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{`Measurements · ${ym}`}</Caption>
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
          <Display>Measure.</Display>
          <BodySm className="mt-2">
            Monthly tape measurements. Skip any you didn't take — partials are fine.
          </BodySm>
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-5 gap-5">
          {FIELDS.map((f) => {
            const isOn = values[f.key] !== undefined;
            return (
              <View key={f.key} className="gap-2">
                <View className="flex-row items-baseline justify-between">
                  <Heading2>{f.label}</Heading2>
                  <Pressable
                    onPress={() => {
                      haptic.selection();
                      setValues((prev) =>
                        prev[f.key] !== undefined
                          ? { ...prev, [f.key]: undefined }
                          : { ...prev, [f.key]: 80 },
                      );
                    }}
                    android_ripple={null}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: isOn }}
                    className={`px-3 py-1 border-2 ${
                      isOn ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg' : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
                    }`}
                  >
                    <Caption className={isOn ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
                      {isOn ? 'On' : 'Off'}
                    </Caption>
                  </Pressable>
                </View>
                {isOn && (
                  <Stepper
                    value={values[f.key] ?? 80}
                    onChange={(v) => setValues((prev) => ({ ...prev, [f.key]: v }))}
                    step={0.5}
                    min={10}
                    max={300}
                    unit="cm"
                  />
                )}
              </View>
            );
          })}

          <View className="gap-2 pt-2 border-t-2 border-fg/30 dark:border-d-fg/30 mt-2">
            <View className="flex-row items-baseline justify-between">
              <Heading2>Body fat %</Heading2>
              <Pressable
                onPress={() => {
                  haptic.selection();
                  setLogBf((v) => !v);
                  if (!logBf && bodyFat === undefined) setBodyFat(15);
                }}
                android_ripple={null}
                accessibilityRole="switch"
                accessibilityState={{ checked: logBf }}
                className={`px-3 py-1 border-2 ${
                  logBf ? 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg' : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
                }`}
              >
                <Caption className={logBf ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'}>
                  {logBf ? 'On' : 'Off'}
                </Caption>
              </Pressable>
            </View>
            {logBf && (
              <Stepper
                value={bodyFat ?? 15}
                onChange={setBodyFat}
                step={0.5}
                min={3}
                max={60}
                unit="%"
              />
            )}
          </View>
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
            Save measurements
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}
