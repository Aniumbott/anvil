import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm } from '@/components/ui/Text';

export default function PlanScreen() {
  return (
    <Screen>
      <View className="px-5 pt-6">
        <Caption>Programs & Library</Caption>
        <Display className="mt-1">Plan.</Display>
        <BodySm className="mt-2">
          Templates, mesocycles, the exercise library. Phase 1 fills this in.
        </BodySm>
      </View>
    </Screen>
  );
}
