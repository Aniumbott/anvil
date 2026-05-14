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
  Button,
  Badge,
  Rule,
  TickScale,
  ListItem,
  StatBlock,
} from '@/components/ui';
import { haptic } from '@/lib/haptics';

const EXERCISES = [
  { idx: '01', name: 'Bench Press', sets: '4 × 6', load: '90 kg', pr: true },
  { idx: '02', name: 'Overhead Press', sets: '3 × 8', load: '55 kg', pr: false },
  { idx: '03', name: 'Incline DB', sets: '3 × 10', load: '28 kg', pr: false },
  { idx: '04', name: 'Tricep Pushdown', sets: '3 × 12', load: '25 kg', pr: false },
  { idx: '05', name: 'Lateral Raise', sets: '3 × 15', load: '10 kg', pr: false },
];

export default function TrainScreen() {
  return (
    <Screen>
      {/* Top status bar */}
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Label className="text-muted-fg dark:text-d-muted-fg">Tue · W14 · D02</Label>
        <NumMono className="text-muted-fg dark:text-d-muted-fg">17:42</NumMono>
      </View>
      <Rule />

      {/* Hero */}
      <View className="px-5 pt-6 pb-4">
        <Caption>Today's session</Caption>
        <Heading2 className="mt-1 text-[40px] leading-[42px] tracking-tight font-display">
          PUSH DAY
        </Heading2>
        <BodySm className="mt-2">5 exercises · 45 min · Block 02 / Phase A</BodySm>
      </View>

      {/* Recovery scale */}
      <View className="px-5 pb-5 flex-row items-end justify-between">
        <View className="flex-1">
          <Caption className="mb-1">Recovery</Caption>
          <TickScale ticks={20} filled={18} />
        </View>
        <NumMono className="ml-3">88 / 100</NumMono>
      </View>

      <Rule />

      {/* Hero KPI */}
      <View className="px-5 py-6">
        <StatBlock
          label="Target volume · today"
          value="1,847"
          unit="kg"
          delta="+12% wk"
          context="vs last week's push day"
        />
      </View>

      <Rule weight="thick" />

      {/* Exercise list */}
      <View className="px-5 py-4">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Lifts</Heading2>
          <Label className="text-muted-fg dark:text-d-muted-fg">{EXERCISES.length} total</Label>
        </View>

        {EXERCISES.map((ex, i) => (
          <ListItem
            key={ex.idx}
            index={ex.idx}
            title={ex.name}
            badge={ex.pr ? <Badge variant="accent">PR</Badge> : undefined}
            meta={ex.sets}
            metaSecondary={ex.load}
            noRule={i === EXERCISES.length - 1}
            onPress={() => {
              /* Phase 1: open exercise detail */
            }}
          />
        ))}
      </View>

      <Rule weight="thick" />

      {/* CTA */}
      <View className="px-5 py-6">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          hapticOnPress="heavy"
          onPress={() => {
            haptic.heavy();
          }}
        >
          Start session ▸
        </Button>
        <Body className="mt-3 text-center text-muted-fg dark:text-d-muted-fg">
          Rest day yesterday · ready to load
        </Body>
      </View>
    </Screen>
  );
}
