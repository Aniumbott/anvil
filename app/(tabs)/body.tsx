import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Rule, EmptyState } from '@/components/ui';
import { PulseBrut } from '@/components/ui/icons/BrutalistIcons';

export default function BodyScreen() {
  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Recovery · Mobility · Metrics</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Body.</Display>
        <BodySm className="mt-2">
          Daily check-in, bodyweight, sleep, soreness, mobility routines.
        </BodySm>
      </View>

      <Rule weight="thick" />

      <EmptyState
        icon={PulseBrut}
        title="No check-in today"
        body="Spend 30 seconds on a daily check-in: bodyweight, sleep hours, readiness, and soreness on a body map."
        action={{ label: 'Start check-in', onPress: () => {} }}
      />
    </Screen>
  );
}
