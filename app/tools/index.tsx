import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  BodySm,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

type Tool = {
  slug: string;
  name: string;
  oneLiner: string;
  route: string;
};

const TOOLS: Tool[] = [
  {
    slug: 'plate-calculator',
    name: 'Plate Calculator',
    oneLiner: 'What plates to load per side for a target weight.',
    route: '/tools/plate-calculator',
  },
  {
    slug: '1rm-calculator',
    name: '1RM Calculator',
    oneLiner: 'Estimate your 1-rep max from a working set (Epley).',
    route: '/tools/1rm-calculator',
  },
  {
    slug: 'percent-1rm',
    name: '% of 1RM',
    oneLiner: 'Full 50–100% load table for a given 1RM.',
    route: '/tools/percent-1rm',
  },
  {
    slug: 'macros',
    name: 'Macros',
    oneLiner: 'TDEE and macro split from your stats and goal.',
    route: '/tools/macros',
  },
  {
    slug: 'timer',
    name: 'Interval Timer',
    oneLiner: 'Tabata, EMOM, AMRAP — work/rest with haptic cues.',
    route: '/tools/timer',
  },
];

export default function ToolsScreen() {
  const router = useRouter();
  const colors = useColors();

  return (
    <Screen scroll>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Tools · Calculators</Caption>
        <Pressable
          onPress={() => {
            haptic.light();
            router.back();
          }}
          android_ripple={null}
          accessibilityLabel="Close"
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Tools.</Display>
        <BodySm className="mt-2">
          {`Five focused calculators every lifter needs. ${TOOLS.length} tools.`}
        </BodySm>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-5 gap-3">
        {TOOLS.map((t, i) => (
          <Pressable
            key={t.slug}
            onPress={() => {
              haptic.light();
              router.push(t.route as never);
            }}
            android_ripple={null}
            accessibilityRole="link"
            accessibilityLabel={`Open ${t.name}`}
          >
            <Card variant="default" className="p-4">
              <View className="flex-row items-baseline justify-between mb-2">
                <Heading2>{t.name}</Heading2>
                <NumMono className="text-muted-fg dark:text-d-muted-fg">
                  {String(i + 1).padStart(2, '0')}
                </NumMono>
              </View>
              <BodySm>{t.oneLiner}</BodySm>
              <View className="flex-row items-baseline justify-end mt-3">
                <Label>Open ▸</Label>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
