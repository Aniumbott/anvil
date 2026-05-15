import React, { useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Button,
  Caption,
  Display,
  Input,
  Label,
  Rule,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useCustomExercises } from '@/lib/store/customExercises';
import {
  EQUIPMENT_LABELS,
  MUSCLE_LABELS,
  type Equipment,
  type MuscleGroup,
} from '@/lib/types';

/**
 * Add a user-defined exercise to the library. Saved to AsyncStorage via
 * the customExercises store and merged into search results automatically.
 *
 * Minimal form: name, primary muscle, equipment. The rest of the Exercise
 * shape is filled with sensible defaults.
 */

export default function CustomExerciseNewScreen() {
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();
  const add = useCustomExercises((s) => s.add);

  const [name, setName] = useState('');
  const [primaryMuscle, setPrimaryMuscle] = useState<MuscleGroup | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [notes, setNotes] = useState('');

  const canSave = name.trim().length > 0 && primaryMuscle && equipment;

  const onSave = () => {
    if (!canSave || !primaryMuscle || !equipment) return;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    add({
      id: `custom-${slug}-${Date.now().toString(36).slice(-4)}`,
      name: name.trim(),
      aliases: [],
      category: 'strength',
      primaryMuscles: [primaryMuscle],
      secondaryMuscles: [],
      equipment: [equipment],
      level: 'intermediate',
      force: 'push',
      mechanic: 'compound',
      instructions: [],
      notes: notes.trim() || undefined,
    });
    haptic.success();
    toast.show({ kind: 'success', message: 'Custom exercise saved.' });
    router.back();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Library · New custom exercise</Caption>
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
          <Display>New.</Display>
          <BodySm className="mt-2">
            Add a custom exercise. It joins the search results and stays
            on this device.
          </BodySm>
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-5 gap-5">
          <View>
            <Label className="mb-2">Name</Label>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="e.g. Reverse Nordic Curl"
              autoCapitalize="words"
              maxLength={60}
            />
          </View>

          <View>
            <Label className="mb-2">Primary muscle</Label>
            <View className="flex-row flex-wrap gap-2">
              {(Object.keys(MUSCLE_LABELS) as MuscleGroup[]).map((m) => (
                <Pressable
                  key={m}
                  onPress={() => {
                    haptic.light();
                    setPrimaryMuscle(m);
                  }}
                  android_ripple={null}
                  accessibilityRole="button"
                  accessibilityLabel={MUSCLE_LABELS[m]}
                >
                  <Badge variant={primaryMuscle === m ? 'accent' : 'default'}>
                    {MUSCLE_LABELS[m]}
                  </Badge>
                </Pressable>
              ))}
            </View>
          </View>

          <View>
            <Label className="mb-2">Equipment</Label>
            <View className="flex-row flex-wrap gap-2">
              {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((eq) => (
                <Pressable
                  key={eq}
                  onPress={() => {
                    haptic.light();
                    setEquipment(eq);
                  }}
                  android_ripple={null}
                  accessibilityRole="button"
                  accessibilityLabel={EQUIPMENT_LABELS[eq]}
                >
                  <Badge variant={equipment === eq ? 'accent' : 'default'}>
                    {EQUIPMENT_LABELS[eq]}
                  </Badge>
                </Pressable>
              ))}
            </View>
          </View>

          <View>
            <Label className="mb-2">Notes (optional)</Label>
            <Input
              value={notes}
              onChangeText={setNotes}
              placeholder="Form cue, setup, etc."
              multiline
              numberOfLines={3}
              maxLength={200}
            />
          </View>
        </View>

        <Rule weight="thick" />

        <View className="px-5 py-5 gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canSave}
            onPress={onSave}
          >
            Save exercise
          </Button>
          <Button variant="secondary" fullWidth onPress={() => router.back()}>
            Cancel
          </Button>
        </View>

        <View className="px-5 py-3">
          <Caption className="text-muted-fg dark:text-d-muted-fg">
            Note: custom exercises live on this device only. To delete one
            later, find it in the library and use the delete option in its
            detail page (coming soon).
          </Caption>
        </View>
      </ScrollView>
    </Screen>
  );
}
