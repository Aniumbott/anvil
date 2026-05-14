import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Rule, EmptyState } from '@/components/ui';
import { GridBrut } from '@/components/ui/icons/BrutalistIcons';

export default function PlanScreen() {
  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Programs · Library</Caption>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Plan.</Display>
        <BodySm className="mt-2">Templates, mesocycles, and the exercise library.</BodySm>
      </View>

      <Rule weight="thick" />

      <EmptyState
        icon={GridBrut}
        title="No programs yet"
        body="Pick a template like PPL or 5/3/1, or build a program from scratch. AI Coach can personalize starting weights from your history."
        action={{ label: 'Browse templates', onPress: () => {} }}
      />
    </Screen>
  );
}
