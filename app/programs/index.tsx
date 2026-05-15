import React from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useAllPrograms } from '@/lib/repo/library';
import { usePrograms } from '@/lib/store/programs';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function ProgramsListScreen() {
  const router = useRouter();
  const colors = useColors();
  const activeProgramId = usePrograms((s) => s.activeProgramId);
  const savedPrograms = usePrograms((s) => s.savedPrograms);
  const PROGRAMS = useAllPrograms();

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Programs · Templates</Caption>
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

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-6 pb-4">
          <Display>Programs.</Display>
          <BodySm className="mt-2">
            {`${PROGRAMS.length} battle-tested templates${
              savedPrograms.length > 0 ? ` + ${savedPrograms.length} of your own` : ''
            }. Pick one as your active program.`}
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* AI design CTA — always at the top */}
        <View className="px-5 py-5">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            hapticOnPress="heavy"
            onPress={() => router.push('/coach/design' as never)}
          >
            Design with AI ▸
          </Button>
          <BodySm className="mt-2 text-muted-fg dark:text-d-muted-fg">
            Coach builds a personalized program from your profile + goals + equipment.
          </BodySm>
        </View>

        {/* Saved (user-authored + AI-generated) programs */}
        {savedPrograms.length > 0 && (
          <>
            <Rule />
            <View className="px-5 py-5">
              <View className="flex-row items-baseline justify-between mb-3">
                <Heading2>Your programs</Heading2>
                <NumMono className="text-muted-fg dark:text-d-muted-fg">{savedPrograms.length}</NumMono>
              </View>
              {savedPrograms.map((p, i) => (
                <ProgramRow
                  key={p.id}
                  index={i}
                  program={p}
                  active={p.id === activeProgramId}
                  badgeText="Custom"
                  onPress={() => router.push(`/programs/${p.id}`)}
                />
              ))}
            </View>
          </>
        )}

        {/* Built-in templates */}
        <Rule />
        <View className="px-5 py-5">
          <View className="flex-row items-baseline justify-between mb-3">
            <Heading2>Templates</Heading2>
            <NumMono className="text-muted-fg dark:text-d-muted-fg">{PROGRAMS.length}</NumMono>
          </View>
          {PROGRAMS.map((p, i) => (
            <ProgramRow
              key={p.id}
              index={i}
              program={p}
              active={p.id === activeProgramId}
              badgeText={null}
              onPress={() => router.push(`/programs/${p.id}`)}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

function ProgramRow({
  index,
  program: p,
  active,
  badgeText,
  onPress,
}: {
  index: number;
  program: { id: string; name: string; description: string; daysPerWeek: number; workouts: { id: string }[] };
  active: boolean;
  badgeText: string | null;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        haptic.light();
        onPress();
      }}
      android_ripple={null}
      accessibilityRole="button"
      accessibilityLabel={`${p.name} · ${p.description}`}
      className="mb-3"
    >
      <Card variant="default" className="p-4">
        <View className="flex-row items-baseline justify-between mb-2">
          <NumMono className="text-muted-fg dark:text-d-muted-fg">
            {String(index + 1).padStart(2, '0')}
          </NumMono>
          <View className="flex-row gap-2">
            {badgeText ? <Badge>{badgeText}</Badge> : null}
            {active ? <Badge variant="accent">Active</Badge> : null}
          </View>
        </View>
        <Label className="mb-2">{p.name}</Label>
        <Body className="text-muted-fg dark:text-d-muted-fg mb-3">{p.description}</Body>
        <View className="flex-row items-baseline justify-between border-t-2 border-fg/30 dark:border-d-fg/30 pt-3 gap-3">
          <NumMono className="text-muted-fg dark:text-d-muted-fg">
            {`${p.daysPerWeek} day${p.daysPerWeek === 1 ? '' : 's'} · ${p.workouts.length} workout${p.workouts.length === 1 ? '' : 's'}`}
          </NumMono>
          <Label className="text-fg dark:text-d-fg">View ▸</Label>
        </View>
      </Card>
    </Pressable>
  );
}
