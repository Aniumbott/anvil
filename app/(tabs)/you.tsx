import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Heading2, Body } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Rule } from '@/components/ui/Rule';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useTheme, THEME_OPTIONS } from '@/design/theme';

export default function YouScreen() {
  const { preference, setPreference } = useTheme();

  return (
    <Screen>
      {/* Top status bar (matches Train screen) */}
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Profile · Settings · Integrations</Caption>
      </View>
      <Rule />

      {/* Hero */}
      <View className="px-5 pt-6 pb-4">
        <Display>You.</Display>
        <BodySm className="mt-2">Theme, units, AI key, Health Connect, data export.</BodySm>
      </View>

      <Rule weight="thick" />

      {/* Theme selector — three-option segmented control */}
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

      {/* Auth + AI key — placeholder buttons for Phase 1+ */}
      <View className="px-5 py-6">
        <Heading2 className="mb-3">Account</Heading2>
        <View className="gap-3">
          <Button variant="primary" fullWidth onPress={() => {}}>
            Sign in with Google
          </Button>
          <Button variant="secondary" fullWidth onPress={() => {}}>
            Configure AI key
          </Button>
        </View>
      </View>

      <Rule />

      <View className="px-5 py-6">
        <Heading2 className="mb-3">Data</Heading2>
        <View className="gap-3">
          <Button variant="secondary" fullWidth onPress={() => {}}>
            Export data
          </Button>
          <Button variant="secondary" fullWidth onPress={() => {}}>
            Health Connect
          </Button>
        </View>
      </View>
    </Screen>
  );
}
