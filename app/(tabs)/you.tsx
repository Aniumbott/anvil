import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Display,
  BodySm,
  Heading2,
  Body,
  Button,
  Rule,
  SegmentedControl,
} from '@/components/ui';
import { useTheme, THEME_OPTIONS } from '@/design/theme';
import { useSettings, type WeightUnit, type DistanceUnit } from '@/lib/settings';

const HAPTIC_OPTIONS: ReadonlyArray<{ value: 'on' | 'off'; label: string }> = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];

const WEIGHT_OPTIONS: ReadonlyArray<{ value: WeightUnit; label: string }> = [
  { value: 'kg', label: 'KG' },
  { value: 'lb', label: 'LB' },
];

const DISTANCE_OPTIONS: ReadonlyArray<{ value: DistanceUnit; label: string }> = [
  { value: 'km', label: 'KM' },
  { value: 'mi', label: 'MI' },
];

export default function YouScreen() {
  const router = useRouter();
  const { preference, setPreference } = useTheme();
  const hapticsEnabled = useSettings((s) => s.hapticsEnabled);
  const setHapticsEnabled = useSettings((s) => s.setHapticsEnabled);
  const units = useSettings((s) => s.units);
  const setWeightUnit = useSettings((s) => s.setWeightUnit);
  const setDistanceUnit = useSettings((s) => s.setDistanceUnit);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Profile · Settings · Integrations</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>You.</Display>
        <BodySm className="mt-2">Theme, haptics, units, AI key, Health Connect, data export.</BodySm>
      </View>

      <Rule weight="thick" />

      {/* Theme */}
      <View className="px-5 py-6">
        <Heading2 className="mb-1">Theme</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-4">
          {preference === 'system'
            ? 'Following your device setting.'
            : preference === 'light'
              ? 'Cream paper. Recommended.'
              : 'Inverted paper, for low-light sessions.'}
        </Body>
        <SegmentedControl
          options={THEME_OPTIONS}
          value={preference}
          onChange={setPreference}
          accessibilityLabel="App theme"
        />
      </View>

      <Rule />

      {/* Haptics */}
      <View className="px-5 py-6">
        <Heading2 className="mb-1">Haptics</Heading2>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-4">
          Vibration feedback on press, set log, and PR detection. No effect on web.
        </Body>
        <SegmentedControl
          options={HAPTIC_OPTIONS}
          value={hapticsEnabled ? 'on' : 'off'}
          onChange={(v) => setHapticsEnabled(v === 'on')}
          accessibilityLabel="Haptics enabled"
        />
      </View>

      <Rule />

      {/* Units */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Units</Heading2>

        <Body className="text-muted-fg dark:text-d-muted-fg mb-2">Weight</Body>
        <SegmentedControl
          options={WEIGHT_OPTIONS}
          value={units.weight}
          onChange={setWeightUnit}
          accessibilityLabel="Weight unit"
        />

        <Body className="text-muted-fg dark:text-d-muted-fg mb-2 mt-5">Distance</Body>
        <SegmentedControl
          options={DISTANCE_OPTIONS}
          value={units.distance}
          onChange={setDistanceUnit}
          accessibilityLabel="Distance unit"
        />
      </View>

      <Rule weight="thick" />

      {/* Profile */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Profile</Heading2>
        <View className="gap-3">
          <Button
            variant="primary"
            fullWidth
            onPress={() => router.push('/profile' as never)}
          >
            Edit profile
          </Button>
        </View>
      </View>

      <Rule />

      {/* Account */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Account</Heading2>
        <View className="gap-3">
          <Button
            variant="primary"
            fullWidth
            onPress={() => router.push('/account' as never)}
          >
            Cloud account + backup
          </Button>
          <Button variant="secondary" fullWidth onPress={() => router.push('/coach/key' as never)}>
            Configure AI key
          </Button>
        </View>
      </View>

      <Rule />

      {/* Data */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Data</Heading2>
        <View className="gap-3">
          <Button
            variant="secondary"
            fullWidth
            onPress={() => router.push('/export' as never)}
          >
            Export data
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onPress={() => router.push('/analytics' as never)}
          >
            Analytics
          </Button>
          <Button variant="secondary" fullWidth disabled onPress={() => {}}>
            Health Connect (Phase 8)
          </Button>
        </View>
      </View>
    </Screen>
  );
}
