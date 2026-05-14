import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Rule, EmptyState } from '@/components/ui';
import { MessageBrut } from '@/components/ui/icons/BrutalistIcons';

export default function CoachScreen() {
  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Gemini · Personalize · Recap</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Coach.</Display>
        <BodySm className="mt-2">AI program tuning, exercise Q&A, weekly recaps.</BodySm>
      </View>

      <Rule weight="thick" />

      <EmptyState
        icon={MessageBrut}
        title="Add your AI key"
        body="Anvil uses your free Gemini AI Studio key for personalized program tuning and Q&A. Add it once and never enter it again."
        action={{ label: 'Configure key', onPress: () => {} }}
      />
    </Screen>
  );
}
