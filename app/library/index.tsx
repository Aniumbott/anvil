import React, { useMemo, useState } from 'react';
import { View, FlatList, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Display,
  BodySm,
  Heading2,
  Label,
  NumMono,
  Rule,
  Input,
  ListItem,
  Badge,
  SegmentedControl,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { searchExercises } from '@/lib/exerciseDb';
import { EQUIPMENT_LABELS, type Equipment, MUSCLE_LABELS } from '@/lib/types';
import { haptic } from '@/lib/haptics';
import { useColors } from '@/design/theme';
import { useWorkoutBuilder, type DraftExercise } from '@/lib/store/workout';

/**
 * Hoisted-outside-render stable reference. Returning `[]` from inside the
 * Zustand selector creates a NEW empty array each call, which causes
 * downstream useMemo deps to invalidate every render → 'Maximum update
 * depth exceeded' infinite loop. Returning the same EMPTY reference fixes it.
 */
const EMPTY_EXERCISES: DraftExercise[] = [];

const EQUIPMENT_OPTIONS: ReadonlyArray<{ value: Equipment | 'any'; label: string }> = [
  { value: 'any', label: 'All' },
  { value: 'barbell', label: 'BB' },
  { value: 'dumbbells', label: 'DB' },
  { value: 'bodyweight', label: 'BW' },
];

export default function LibraryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ selectFor?: string }>();
  const colors = useColors();
  const [q, setQ] = useState('');
  const [equipment, setEquipment] = useState<Equipment | 'any'>('any');

  // When called from the workout builder, the screen flips into a selection
  // mode: tapping a row adds it to the draft and pops back. Otherwise tapping
  // pushes to the detail view.
  const selectMode = params.selectFor === 'builder';
  const addExercise = useWorkoutBuilder((s) => s.addExercise);
  const draftExercises = useWorkoutBuilder((s) => s.draft?.exercises ?? EMPTY_EXERCISES);
  const alreadyAdded = useMemo(
    () => new Set(draftExercises.map((e) => e.exerciseRef)),
    [draftExercises],
  );

  const results = useMemo(
    () => searchExercises({ q: q || undefined, equipment }),
    [q, equipment],
  );

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{selectMode ? 'Pick exercise' : 'Exercise library'}</Caption>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => {
            haptic.light();
            router.back();
          }}
          android_ripple={null}
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-3">
        <Display>{selectMode ? 'Pick.' : 'Library.'}</Display>
        <BodySm className="mt-2">
          {results.length} {results.length === 1 ? 'exercise' : 'exercises'}
          {selectMode ? ' · tap to add to your workout' : ' · search or browse by equipment'}.
        </BodySm>
      </View>

      {!selectMode && (
        <View className="px-5 pb-3 gap-2">
          <Pressable
            onPress={() => {
              haptic.light();
              router.push('/library/equipment' as never);
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel="Browse by equipment"
            className="border-2 border-fg dark:border-d-fg bg-bg dark:bg-d-bg px-4 h-12 flex-row items-center justify-between"
          >
            <Label>Browse by equipment</Label>
            <Label>▸</Label>
          </Pressable>
          <Pressable
            onPress={() => {
              haptic.light();
              router.push('/library/custom-new' as never);
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel="Add custom exercise"
            className="border-2 border-fg dark:border-d-fg bg-bg dark:bg-d-bg px-4 h-12 flex-row items-center justify-between"
          >
            <Label>Add custom exercise</Label>
            <Label>+</Label>
          </Pressable>
        </View>
      )}

      <View className="px-5 pb-3">
        <Input
          value={q}
          onChangeText={setQ}
          placeholder="Bench, deadlift, row…"
          accessibilityLabel="Search exercises"
          returnKeyType="search"
        />
      </View>

      <View className="px-5 pb-4">
        <Label className="mb-2 text-muted-fg dark:text-d-muted-fg">Equipment quick filter</Label>
        <SegmentedControl
          options={EQUIPMENT_OPTIONS}
          value={equipment}
          onChange={setEquipment}
          accessibilityLabel="Equipment filter"
        />
      </View>

      <Rule />

      {results.length === 0 ? (
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">No matches</Heading2>
          <BodySm className="text-center">
            Try clearing the search or switching equipment to &quot;All&quot;.
          </BodySm>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(ex) => ex.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          renderItem={({ item, index }) => {
            const isAdded = alreadyAdded.has(item.id);
            return (
              <ListItem
                index={String(index + 1).padStart(2, '0')}
                title={item.name}
                badge={
                  selectMode && isAdded ? (
                    <Badge variant="success">Added</Badge>
                  ) : (
                    <Badge>
                      {item.equipment[0] ? EQUIPMENT_LABELS[item.equipment[0]] : ''}
                    </Badge>
                  )
                }
                meta={MUSCLE_LABELS[item.primaryMuscles[0]!]}
                noRule={index === results.length - 1}
                onPress={() => {
                  if (selectMode) {
                    if (!isAdded) {
                      haptic.success();
                      addExercise(item.id);
                    } else {
                      haptic.light();
                    }
                    router.back();
                  } else {
                    router.push(`/library/${item.id}`);
                  }
                }}
              />
            );
          }}
          ListHeaderComponent={
            <View className="flex-row items-baseline justify-between py-3">
              <Heading2>Results</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">{results.length}</NumMono>
            </View>
          }
        />
      )}
    </Screen>
  );
}
