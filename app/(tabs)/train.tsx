import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Heading2,
  Body,
  BodySm,
  Label,
  NumMono,
  NumXL,
} from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Rule, TickScale } from '@/components/ui/Rule';

/**
 * Train · Today screen.
 * Brutalist tool layout: thick top status bar, dominant volume KPI, dense
 * exercise list with mono columns, primary CTA at the bottom.
 */
export default function TrainScreen() {
  const exercises = [
    { idx: '01', name: 'Bench Press', sets: '4 × 6', load: '90 kg', pr: true },
    { idx: '02', name: 'Overhead Press', sets: '3 × 8', load: '55 kg' },
    { idx: '03', name: 'Incline DB', sets: '3 × 10', load: '28 kg' },
    { idx: '04', name: 'Tricep Pushdown', sets: '3 × 12', load: '25 kg' },
    { idx: '05', name: 'Lateral Raise', sets: '3 × 15', load: '10 kg' },
  ];

  return (
    <Screen>
      {/* Top status bar — thick rules above and below, mono meta */}
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Label className="text-muted-fg dark:text-d-muted-fg">Tue · W14 · D02</Label>
        <NumMono className="text-muted-fg dark:text-d-muted-fg">17:42</NumMono>
      </View>
      <Rule />

      {/* Hero: big screen title + meta */}
      <View className="px-5 pt-6 pb-4">
        <Caption>Today's session</Caption>
        <Heading2 className="mt-1 text-[40px] leading-[42px] tracking-tight font-display">
          PUSH DAY
        </Heading2>
        <BodySm className="mt-2">5 exercises · 45 min · Block 02 / Phase A</BodySm>
      </View>

      {/* Recovery scale — accent allowed here as filled ticks on a meter */}
      <View className="px-5 pb-5 flex-row items-end justify-between">
        <View className="flex-1">
          <Caption className="mb-1">Recovery</Caption>
          <TickScale ticks={20} filled={18} />
        </View>
        <NumMono className="ml-3">88 / 100</NumMono>
      </View>

      <Rule />

      {/* Hero KPI — dominant number, centered, big enough to feel like a chalkboard.
          Separated rows prevent any horizontal overflow. */}
      <View className="px-5 py-6">
        <Caption className="mb-2">Target volume · today</Caption>
        <View className="flex-row items-baseline">
          <NumXL className="text-[80px] leading-[72px]">1,847</NumXL>
          <NumMono className="ml-3 mb-1">kg</NumMono>
        </View>
        <View className="flex-row items-center mt-2 gap-2">
          <Badge>+12% wk</Badge>
          <BodySm>vs last week's push day</BodySm>
        </View>
      </View>

      <Rule weight="thick" />

      {/* Exercise list — dense, numbered, mono columns for instant scanning */}
      <View className="px-5 py-4">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Lifts</Heading2>
          <Label className="text-muted-fg dark:text-d-muted-fg">5 total</Label>
        </View>

        {exercises.map((ex, i) => (
          <View key={ex.idx}>
            <View className="flex-row items-center py-3.5">
              <NumMono className="text-muted-fg dark:text-d-muted-fg w-8">{ex.idx}</NumMono>
              <View className="flex-1">
                <Label>{ex.name}</Label>
              </View>
              {ex.pr ? <Badge variant="accent" className="mr-2">PR</Badge> : null}
              <NumMono>{ex.sets}</NumMono>
              <NumMono className="ml-3 text-muted-fg dark:text-d-muted-fg w-16 text-right">
                {ex.load}
              </NumMono>
            </View>
            {i < exercises.length - 1 && <Rule weight="hairline" />}
          </View>
        ))}
      </View>

      <Rule weight="thick" />

      {/* Primary CTA — inverted page (ink bg / cream text). The dominant action. */}
      <View className="px-5 py-6">
        <Button variant="primary" size="lg" fullWidth onPress={() => {}}>
          Start session ▸
        </Button>
        <Body className="mt-3 text-center text-muted-fg dark:text-d-muted-fg">
          Rest day yesterday · ready to load
        </Body>
      </View>
    </Screen>
  );
}
