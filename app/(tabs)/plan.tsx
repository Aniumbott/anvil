import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Display,
  BodySm,
  Heading2,
  Body,
  Rule,
  Button,
  Card,
} from '@/components/ui';
import { GridBrut } from '@/components/ui/icons/BrutalistIcons';
import { allExercises } from '@/lib/exerciseDb';
import { useColors } from '@/design/theme';

export default function PlanScreen() {
  const router = useRouter();
  const colors = useColors();
  const exerciseCount = allExercises().length;

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3">
        <Caption>Programs · Library</Caption>
      </View>
      <Rule />

      {/* Hero */}
      <View className="px-5 pt-6 pb-4">
        <Display>Plan.</Display>
        <BodySm className="mt-2">Templates, mesocycles, and the exercise library.</BodySm>
      </View>

      <Rule weight="thick" />

      {/* Programs — empty for now */}
      <View className="px-5 py-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Programs</Heading2>
          <Caption className="text-muted-fg dark:text-d-muted-fg">none active</Caption>
        </View>

        <Card variant="default" className="p-5">
          <View className="items-center py-4">
            <View className="w-16 h-16 border-2 border-fg dark:border-d-fg items-center justify-center mb-4">
              <GridBrut size={28} color={colors.fg} strokeWidth={2.5} />
            </View>
            <Heading2 className="text-center mb-1">No programs yet</Heading2>
            <Body className="text-center text-muted-fg dark:text-d-muted-fg max-w-[260px]">
              Pick a template like PPL or 5/3/1, or build a program from scratch.
            </Body>
            <View className="mt-5 w-full max-w-[260px]">
              <Button variant="primary" fullWidth onPress={() => {}}>
                Browse templates
              </Button>
            </View>
          </View>
        </Card>
      </View>

      <Rule />

      {/* Exercise Library — accessible always */}
      <View className="px-5 py-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Exercise library</Heading2>
          <Caption className="text-muted-fg dark:text-d-muted-fg">
            {exerciseCount} entries
          </Caption>
        </View>
        <Body className="mb-4 text-muted-fg dark:text-d-muted-fg">
          Search by name, filter by equipment, see muscle activation on the body map.
        </Body>
        <Button variant="secondary" fullWidth onPress={() => router.push('/library')}>
          Open library ▸
        </Button>
      </View>
    </Screen>
  );
}
