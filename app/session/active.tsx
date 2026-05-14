import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { Caption, Display, BodySm, Rule, EmptyState } from '@/components/ui';
import { CloseBrut, GridBrut } from '@/components/ui/icons/BrutalistIcons';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

/**
 * Active session screen — placeholder for Phase 1.5.
 *
 * Next iteration wires the Stepper for weight + reps + RPE per set, the rest
 * timer, inline history, and PR detection. For now we surface the planned
 * workout so the route stays linkable and the rest of the flow can be tested.
 */
export default function ActiveSessionScreen() {
  const router = useRouter();
  const colors = useColors();
  const draft = useWorkoutBuilder((s) => s.draft);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Active session</Caption>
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
        <Display>{draft?.name ?? 'Workout'}</Display>
        <BodySm className="mt-2">
          The set logger (Stepper for weight + reps + RPE) lands in the next pass.
        </BodySm>
      </View>

      <Rule weight="thick" />

      <EmptyState
        icon={GridBrut}
        title="Logger coming next"
        body="Phase 1.5 wires the Stepper, rest timer, inline history, and automatic PR detection. The Plan flow up to this point is fully wired."
        action={{ label: 'Back to plan', onPress: () => router.back() }}
      />
    </Screen>
  );
}
