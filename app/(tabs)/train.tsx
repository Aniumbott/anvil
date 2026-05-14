import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Heading2, NumMono, Label } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function TrainScreen() {
  return (
    <Screen>
      <View className="px-5 pt-6">
        <Caption>Tuesday · Week 14 · Block 02</Caption>
        <Display className="mt-1">Push day.</Display>
        <BodySm className="mt-2">5 exercises · 45 min · Recovery 88%</BodySm>
      </View>

      <View className="px-5 mt-8">
        <Heading2 className="mb-3">Today</Heading2>

        <Card className="mb-3">
          <View className="flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-3">
              <NumMono className="text-muted-fg dark:text-d-muted-fg">01</NumMono>
              <Label>Bench Press</Label>
            </View>
            <NumMono>4 × 6 · 90kg</NumMono>
          </View>
        </Card>

        <Card className="mb-3">
          <View className="flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-3">
              <NumMono className="text-muted-fg dark:text-d-muted-fg">02</NumMono>
              <Label>Overhead Press</Label>
            </View>
            <NumMono>3 × 8 · 55kg</NumMono>
          </View>
        </Card>

        <Card className="mb-3">
          <View className="flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-3">
              <NumMono className="text-muted-fg dark:text-d-muted-fg">03</NumMono>
              <Label>Incline DB</Label>
            </View>
            <NumMono>3 × 10 · 28kg</NumMono>
          </View>
        </Card>
      </View>

      <View className="px-5 mt-8">
        <Button variant="accent" size="lg" fullWidth onPress={() => {}}>
          Start session
        </Button>
      </View>
    </Screen>
  );
}
