import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';

export default function YouScreen() {
  return (
    <Screen>
      <View className="px-5 pt-6">
        <Caption>Profile · Settings · Integrations</Caption>
        <Display className="mt-1">You.</Display>
        <BodySm className="mt-2">
          Theme, units, Gemini API key, Health Connect, data export.
        </BodySm>
      </View>

      <View className="px-5 mt-8 gap-3">
        <Button variant="primary" fullWidth onPress={() => {}}>
          Sign in with Google
        </Button>
        <Button variant="secondary" fullWidth onPress={() => {}}>
          Configure AI key
        </Button>
      </View>
    </Screen>
  );
}
