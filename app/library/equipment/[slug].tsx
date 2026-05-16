import React, { useMemo } from 'react';
import { View, Pressable, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body as BodyText,
  BodySm,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  ListItem,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { EquipmentIllustration } from '@/components/equipment/EquipmentIllustration';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import {
  BODY_HIGHLIGHTER_SLUG,
  EQUIPMENT_CATEGORY,
  EQUIPMENT_CATEGORY_LABELS,
  EQUIPMENT_LABELS,
  type Equipment,
  type MuscleGroup,
  MUSCLE_LABELS,
} from '@/lib/types';
import { musclesByEquipment, searchExercises } from '@/lib/exerciseDb';
import { type Spec } from '@/data/equipmentInfo';
import { useEquipmentInfo } from '@/lib/repo/library';
import { useProfile } from '@/lib/store/profile';
import { useSettings } from '@/lib/settings';
import { formatWeight } from '@/lib/units';
import type { WeightUnit } from '@/lib/settings';

function isEquipment(s: string | undefined): s is Equipment {
  if (!s) return false;
  return s in EQUIPMENT_LABELS;
}

function renderSpecValue(spec: Spec, weightUnit: WeightUnit): string {
  if ('kg' in spec) {
    return formatWeight(spec.kg, weightUnit);
  }
  if ('minKg' in spec) {
    const lo = formatWeight(spec.minKg, weightUnit, { withUnit: false });
    return `${lo} - ${formatWeight(spec.maxKg, weightUnit)}`;
  }
  return spec.value;
}

function buildBodyMapData(
  primary: MuscleGroup[],
  secondary: MuscleGroup[],
): ExtendedBodyPart[] {
  const map = new Map<Slug, number>();
  for (const m of secondary) {
    const slug = BODY_HIGHLIGHTER_SLUG[m] as Slug | undefined;
    if (slug) map.set(slug, 1);
  }
  for (const m of primary) {
    const slug = BODY_HIGHLIGHTER_SLUG[m] as Slug | undefined;
    if (slug) map.set(slug, 2);
  }
  return Array.from(map.entries()).map(([slug, intensity]) => ({
    slug,
    intensity,
    color: '',
  }));
}

export default function EquipmentDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const colors = useColors();
  const profileGender = useProfile((s) => s.profile.gender);

  const weightUnit = useSettings((s) => s.units.weight);
  const eq: Equipment | undefined = isEquipment(slug) ? slug : undefined;
  const info = useEquipmentInfo(eq);

  const results = useMemo(
    () => (eq ? searchExercises({ equipment: eq, limit: 200 }) : []),
    [eq],
  );

  const muscles = useMemo(
    () => (eq ? musclesByEquipment(eq) : { primary: [], secondary: [] }),
    [eq],
  );

  const bodyData = useMemo(
    () => buildBodyMapData(muscles.primary, muscles.secondary),
    [muscles.primary, muscles.secondary],
  );

  if (!eq || !info) {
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
  const bodyGender: 'male' | 'female' = profileGender === 'female' ? 'female' : 'male';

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

      <FlatList
        data={results}
        keyExtractor={(ex) => ex.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <>
            {/* Hero illustration — white background in both themes so the
                fixed-color black PNG illustrations always read correctly.
                Container padding is intentionally tight (px-0 py-3) because
                the PNGs already ship with generous transparent padding —
                doubling up was making the silhouettes look small and lost. */}
            <View
              className="items-center justify-center px-0 py-3"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <EquipmentIllustration slug={eq} size={280} />
            </View>
            <Rule weight="thick" />

            {/* Title + one-liner */}
            <View className="px-5 pt-6 pb-4">
              <Display>{EQUIPMENT_LABELS[eq]}.</Display>
              <BodySm className="mt-2">{info.oneLiner}</BodySm>
            </View>

            {/* Stats strip */}
            <Rule />
            <View className="px-5 py-4 flex-row flex-wrap">
              {info.specs.map((spec) => (
                <View key={spec.label} className="w-1/2 mb-3 pr-3">
                  <Caption className="text-muted-fg dark:text-d-muted-fg mb-1">
                    {spec.label.toUpperCase()}
                  </Caption>
                  <NumMono className="text-base">
                    {renderSpecValue(spec, weightUnit)}
                  </NumMono>
                </View>
              ))}
            </View>

            <Rule weight="thick" />

            {/* Description */}
            <View className="px-5 py-6">
              <Heading2 className="mb-3">Overview</Heading2>
              <BodyText>{info.description}</BodyText>
            </View>

            <Rule />

            {/* Body highlighter — only if we have any muscle data */}
            {bodyData.length > 0 && (
              <>
                <View className="px-5 py-6">
                  <View className="flex-row items-baseline justify-between mb-3">
                    <Heading2>What it trains</Heading2>
                    <Label className="text-muted-fg dark:text-d-muted-fg">
                      {muscles.primary.length} primary
                    </Label>
                  </View>

                  <View className="flex-row items-center justify-around py-2">
                    <View className="items-center">
                      <Body
                        data={bodyData}
                        gender={bodyGender}
                        side="front"
                        scale={0.95}
                        colors={[colors.surface2, colors.accent]}
                        border={colors.fg}
                      />
                      <Caption className="mt-2">Front</Caption>
                    </View>
                    <View className="items-center">
                      <Body
                        data={bodyData}
                        gender={bodyGender}
                        side="back"
                        scale={0.95}
                        colors={[colors.surface2, colors.accent]}
                        border={colors.fg}
                      />
                      <Caption className="mt-2">Back</Caption>
                    </View>
                  </View>

                  {muscles.primary.length > 0 && (
                    <View className="mt-4">
                      <Label className="mb-2">Primary</Label>
                      <View className="flex-row flex-wrap gap-2">
                        {muscles.primary.map((m) => (
                          <Badge key={m} variant="accent">
                            {MUSCLE_LABELS[m]}
                          </Badge>
                        ))}
                      </View>
                    </View>
                  )}
                  {muscles.secondary.length > 0 && (
                    <View className="mt-3">
                      <Label className="mb-2">Secondary</Label>
                      <View className="flex-row flex-wrap gap-2">
                        {muscles.secondary.map((m) => (
                          <Badge key={m}>{MUSCLE_LABELS[m]}</Badge>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
                <Rule />
              </>
            )}

            {/* Setup cues */}
            <View className="px-5 py-6">
              <Heading2 className="mb-4">Setup & form</Heading2>
              {info.setupCues.map((cue, i) => (
                <View key={i} className="flex-row mb-3">
                  <NumMono className="w-8 text-muted-fg dark:text-d-muted-fg">
                    {String(i + 1).padStart(2, '0')}
                  </NumMono>
                  <BodyText className="flex-1">{cue}</BodyText>
                </View>
              ))}
            </View>

            <Rule />

            {/* Safety notes */}
            <View className="px-5 py-6">
              <Heading2 className="mb-3">Safety</Heading2>
              {info.safetyNotes.map((note, i) => (
                <View key={i} className="flex-row mb-3">
                  <View className="w-2 h-2 mt-2 mr-3 bg-accent" />
                  <BodyText className="flex-1">{note}</BodyText>
                </View>
              ))}
            </View>

            <Rule weight="thick" />

            {/* Pros / Cons */}
            <View className="px-5 py-6">
              <Heading2 className="mb-4">Trade-offs</Heading2>

              <Card variant="default" className="p-4 mb-3">
                <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">STRENGTHS</Caption>
                {info.pros.map((p, i) => (
                  <View key={i} className="flex-row mb-2">
                    <NumMono className="w-6 text-accent">+</NumMono>
                    <BodyText className="flex-1">{p}</BodyText>
                  </View>
                ))}
              </Card>

              <Card variant="default" className="p-4">
                <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">LIMITATIONS</Caption>
                {info.cons.map((c, i) => (
                  <View key={i} className="flex-row mb-2">
                    <NumMono className="w-6 text-muted-fg dark:text-d-muted-fg">−</NumMono>
                    <BodyText className="flex-1">{c}</BodyText>
                  </View>
                ))}
              </Card>
            </View>

            {/* Related equipment */}
            {info.related.length > 0 && (
              <>
                <Rule />
                <View className="px-5 py-6">
                  <Heading2 className="mb-3">Related</Heading2>
                  <View className="flex-row flex-wrap gap-2">
                    {info.related.map((r) => (
                      <Pressable
                        key={r}
                        onPress={() => {
                          haptic.light();
                          router.push((`/library/equipment/${r}` as never));
                        }}
                        android_ripple={null}
                        accessibilityRole="link"
                        accessibilityLabel={`Open ${EQUIPMENT_LABELS[r]} details`}
                        className="border-2 border-fg dark:border-d-fg bg-bg dark:bg-d-bg px-3 py-2"
                      >
                        <Label>{EQUIPMENT_LABELS[r]} ▸</Label>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </>
            )}

            <Rule weight="thick" />

            {/* Exercises header */}
            <View className="px-5 pt-6 pb-3 flex-row items-baseline justify-between">
              <Heading2>Exercises</Heading2>
              <NumMono className="text-muted-fg dark:text-d-muted-fg">{results.length}</NumMono>
            </View>
            {results.length === 0 && (
              <View className="px-5 py-8 items-center">
                <BodySm className="text-center max-w-[280px]">
                  No exercises in the library currently use {EQUIPMENT_LABELS[eq]}. The library will
                  grow as we curate more.
                </BodySm>
              </View>
            )}
          </>
        }
        renderItem={({ item, index }) => (
          <View className="px-5">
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
          </View>
        )}
      />
    </Screen>
  );
}
