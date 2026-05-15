import React, { useMemo } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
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
import {
  EQUIPMENT_CATEGORY_LABELS,
  EQUIPMENT_LABELS,
  type Equipment,
  type EquipmentCategory,
} from '@/lib/types';
import {
  allExercises,
  equipmentGroupedByCategory,
  exerciseCountByEquipment,
} from '@/lib/exerciseDb';

const CATEGORY_ORDER: EquipmentCategory[] = [
  'free-weight',
  'machine',
  'cable',
  'bodyweight',
];

export default function EquipmentLibraryScreen() {
  const router = useRouter();
  const colors = useColors();

  const total = allExercises().length;
  const counts = useMemo(() => exerciseCountByEquipment(), []);
  const grouped = useMemo(() => equipmentGroupedByCategory(), []);

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Library · Equipment</Caption>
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
          <Display>Equipment.</Display>
          <BodySm className="mt-2">
            {`Browse the library by what's in front of you. ${total} exercises across ${Object.keys(counts).length} equipment types.`}
          </BodySm>
        </View>

        <Rule weight="thick" />

        {CATEGORY_ORDER.map((cat, ci) => {
          const items = grouped[cat];
          if (!items || items.length === 0) return null;
          return (
            <React.Fragment key={cat}>
              <View className="px-5 py-6">
                <View className="flex-row items-baseline justify-between mb-3">
                  <Heading2>{EQUIPMENT_CATEGORY_LABELS[cat]}</Heading2>
                  <NumMono className="text-muted-fg dark:text-d-muted-fg">{items.length}</NumMono>
                </View>

                <View className="flex-row flex-wrap gap-2">
                  {items.map((eq) => (
                    <EquipmentTile key={eq} equipment={eq} count={counts[eq] ?? 0} />
                  ))}
                </View>
              </View>
              {ci < CATEGORY_ORDER.length - 1 && <Rule />}
            </React.Fragment>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

function EquipmentTile({ equipment, count }: { equipment: Equipment; count: number }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => {
        haptic.light();
        router.push((`/library/equipment/${equipment}` as never));
      }}
      android_ripple={null}
      accessibilityRole="button"
      accessibilityLabel={`${EQUIPMENT_LABELS[equipment]} · ${count} exercises`}
      className="w-[48.5%] lg:w-[32.5%] xl:w-[24%]"
    >
      <Card variant="default" className="p-3">
        <View className="flex-row items-baseline justify-between">
          <Label className="flex-1" numberOfLines={2}>
            {EQUIPMENT_LABELS[equipment]}
          </Label>
          <NumMono className="text-muted-fg dark:text-d-muted-fg">{count}</NumMono>
        </View>
      </Card>
    </Pressable>
  );
}
