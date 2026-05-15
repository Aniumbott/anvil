import React, { useMemo } from 'react';
import { View, Pressable, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Button,
  Caption,
  Display,
  Heading2,
  ListItem,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import {
  EQUIPMENT_CATEGORY,
  EQUIPMENT_CATEGORY_LABELS,
  EQUIPMENT_LABELS,
  type Equipment,
  MUSCLE_LABELS,
} from '@/lib/types';
import { searchExercises } from '@/lib/exerciseDb';

function isEquipment(s: string | undefined): s is Equipment {
  if (!s) return false;
  return s in EQUIPMENT_LABELS;
}

export default function EquipmentDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const colors = useColors();

  const eq: Equipment | undefined = isEquipment(slug) ? slug : undefined;

  const results = useMemo(
    () => (eq ? searchExercises({ equipment: eq, limit: 200 }) : []),
    [eq],
  );

  if (!eq) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Equipment</Caption>
          <Pressable onPress={() => router.back()} android_ripple={null} accessibilityLabel="Close" className="p-1">
            <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
          </Pressable>
        </View>
        <Rule />
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Not found</Heading2>
          <BodySm className="text-center">That equipment slug isn't in the library.</BodySm>
          <View className="mt-6 w-full max-w-[280px]">
            <Button variant="primary" fullWidth onPress={() => router.back()}>
              Back
            </Button>
          </View>
        </View>
      </Screen>
    );
  }

  const categoryLabel = EQUIPMENT_CATEGORY_LABELS[EQUIPMENT_CATEGORY[eq]];

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{categoryLabel.toUpperCase()}</Caption>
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
        <Display>{EQUIPMENT_LABELS[eq]}</Display>
        <BodySm className="mt-2">
          {`${results.length} exercise${results.length === 1 ? '' : 's'} use this equipment.`}
        </BodySm>
      </View>

      <Rule weight="thick" />

      {results.length === 0 ? (
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Nothing here yet</Heading2>
          <BodySm className="text-center max-w-[280px]">
            No exercises in the library currently use {EQUIPMENT_LABELS[eq]}. The library will grow
            as we curate more.
          </BodySm>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(ex) => ex.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          ListHeaderComponent={
            <View className="flex-row items-baseline justify-between py-3">
              <Heading2>Exercises</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">{results.length}</NumMono>
            </View>
          }
          renderItem={({ item, index }) => (
            <ListItem
              index={String(index + 1).padStart(2, '0')}
              title={item.name}
              badge={
                <Badge>
                  {item.primaryMuscles[0] ? MUSCLE_LABELS[item.primaryMuscles[0]] : ''}
                </Badge>
              }
              meta={item.level}
              noRule={index === results.length - 1}
              onPress={() => router.push((`/library/${item.id}` as never))}
            />
          )}
        />
      )}
    </Screen>
  );
}
