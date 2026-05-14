import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm } from '@/components/ui/Text';

export default function BodyScreen() {
  return (
    <Screen>
      <View className="px-5 pt-6">
        <Caption>Recovery · Mobility · Metrics</Caption>
        <Display className="mt-1">Body.</Display>
        <BodySm className="mt-2">
          Daily check-in, bodyweight, sleep, soreness, mobility routines. Phase 4 fills this in.
        </BodySm>
      </View>
    </Screen>
  );
}
