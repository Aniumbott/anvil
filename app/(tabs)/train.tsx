import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Heading2, NumMono, Label, NumXL } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function TrainScreen() {
  return (
    <Screen>
      {/* Header — eyebrow + display title, no ornament */}
      <View className="px-5 pt-6">
        <Caption>Tuesday · Week 14 · Block 02</Caption>
        <Display className="mt-1">Push day.</Display>
        <BodySm className="mt-2">5 exercises · 45 min · recovery 88%</BodySm>
      </View>

      {/* Volume KPI — typography is the visual */}
      <View className="px-5 mt-8 border-t-2 border-b-2 border-fg dark:border-d-fg py-5">
        <View className="flex-row items-baseline justify-between">
          <View>
            <NumXL>1,847</NumXL>
            <Caption className="mt-1">Target volume (kg)</Caption>
          </View>
          <NumMono>+12% vs last week</NumMono>
        </View>
      </View>

      {/* Today's exercise list */}
      <View className="px-5 mt-6">
        <Heading2 className="mb-3">Today</Heading2>

        <Card className="mb-3">
          <View className="flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-3 flex-1">
              <NumMono className="text-muted-fg dark:text-d-muted-fg">01</NumMono>
              <Label>Bench Press</Label>
            </View>
            <View className="flex-row items-center gap-2">
              <Badge variant="accent">PR</Badge>
              <NumMono>4 × 6 · 90kg</NumMono>
            </View>
          </View>
        </Card>

        <Card className="mb-3">
          <View className="flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-3 flex-1">
              <NumMono className="text-muted-fg dark:text-d-muted-fg">02</NumMono>
              <Label>Overhead Press</Label>
            </View>
            <NumMono>3 × 8 · 55kg</NumMono>
          </View>
        </Card>

        <Card className="mb-3">
          <View className="flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-3 flex-1">
              <NumMono className="text-muted-fg dark:text-d-muted-fg">03</NumMono>
              <Label>Incline DB</Label>
            </View>
            <NumMono>3 × 10 · 28kg</NumMono>
          </View>
        </Card>
      </View>

      {/* Primary CTA — ink page inverted. Cream text on ink, no orange. */}
      <View className="px-5 mt-8">
        <Button variant="primary" size="lg" fullWidth onPress={() => {}}>
          Start session
        </Button>
      </View>
    </Screen>
  );
}
