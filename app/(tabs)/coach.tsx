import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm } from '@/components/ui/Text';

export default function CoachScreen() {
  return (
    <Screen>
      <View className="px-5 pt-6">
        <Caption>Gemini · Personalize · Recap</Caption>
        <Display className="mt-1">Coach.</Display>
        <BodySm className="mt-2">
          AI program tuning, Q&A, weekly recaps. Phase 6 fills this in.
        </BodySm>
      </View>
    </Screen>
  );
}
