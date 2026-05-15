import React from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';
import { Screen } from '@/components/layout/Screen';
import {
  Caption,
  Display,
  Heading2,
  Body as BodyText,
  BodySm,
  Label,
  NumMono,
  Rule,
  Badge,
  Button,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { getExercise } from '@/lib/exerciseDb';
import { useCustomExercises } from '@/lib/store/customExercises';
import {
  MUSCLE_LABELS,
  EQUIPMENT_LABELS,
  BODY_HIGHLIGHTER_SLUG,
  type MuscleGroup,
} from '@/lib/types';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function ExerciseDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();
  const removeCustom = useCustomExercises((s) => s.remove);
  const exercise = slug ? getExercise(slug) : undefined;
  const isCustom = Boolean(exercise && exercise.id.startsWith('custom-'));

  if (!exercise) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Exercise</Caption>
          <Pressable
            onPress={() => router.back()}
            android_ripple={null}
            accessibilityLabel="Close"
            className="p-1"
          >
            <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
          </Pressable>
        </View>
        <Rule />
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Not found</Heading2>
          <BodySm className="text-center">No exercise matches that slug.</BodySm>
          <View className="mt-6 w-full max-w-[280px]">
            <Button variant="primary" fullWidth onPress={() => router.back()}>
              Back to library
            </Button>
          </View>
        </View>
      </Screen>
    );
  }

  const bodyData = buildBodyMapData(exercise.primaryMuscles, exercise.secondaryMuscles);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{exercise.category.toUpperCase()}</Caption>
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

      {/* Hero — name + meta */}
      <View className="px-5 pt-6 pb-3">
        <Caption>
          {exercise.force.toUpperCase()} · {exercise.mechanic.toUpperCase()} ·{' '}
          {exercise.level.toUpperCase()}
        </Caption>
        <Display className="mt-1">{exercise.name}</Display>
        {exercise.aliases.length > 0 && (
          <BodySm className="mt-2">aka {exercise.aliases.join(' · ')}</BodySm>
        )}
      </View>

      <Rule weight="thick" />

      {/* Body map — front + back, primary muscles in accent, secondary muted */}
      <View className="px-5 py-6">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Muscles worked</Heading2>
          <Label className="text-muted-fg dark:text-d-muted-fg">
            {bodyData.length} regions
          </Label>
        </View>

        <View className="flex-row items-center justify-around py-2">
          <View className="items-center">
            <Body
              data={bodyData}
              gender="male"
              side="front"
              scale={1.0}
              colors={[colors.surface2, colors.accent]}
              border={colors.fg}
            />
            <Caption className="mt-2">Front</Caption>
          </View>
          <View className="items-center">
            <Body
              data={bodyData}
              gender="male"
              side="back"
              scale={1.0}
              colors={[colors.surface2, colors.accent]}
              border={colors.fg}
            />
            <Caption className="mt-2">Back</Caption>
          </View>
        </View>

        {/* Muscle group legend */}
        <View className="mt-4 gap-2">
          <View>
            <Label className="mb-2">Primary</Label>
            <View className="flex-row flex-wrap gap-2">
              {exercise.primaryMuscles.map((m) => (
                <Badge key={m} variant="accent">
                  {MUSCLE_LABELS[m]}
                </Badge>
              ))}
            </View>
          </View>
          {exercise.secondaryMuscles.length > 0 && (
            <View className="mt-3">
              <Label className="mb-2">Secondary</Label>
              <View className="flex-row flex-wrap gap-2">
                {exercise.secondaryMuscles.map((m) => (
                  <Badge key={m}>{MUSCLE_LABELS[m]}</Badge>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>

      <Rule weight="thick" />

      {/* Equipment — chips link to each equipment's detail page */}
      <View className="px-5 py-5">
        <Heading2 className="mb-3">Equipment</Heading2>
        <View className="flex-row flex-wrap gap-2">
          {exercise.equipment.map((eq) => (
            <Pressable
              key={eq}
              onPress={() => {
                haptic.light();
                router.push((`/library/equipment/${eq}` as never));
              }}
              android_ripple={null}
              accessibilityRole="link"
              accessibilityLabel={`Open ${EQUIPMENT_LABELS[eq]} details`}
            >
              <Badge>{`${EQUIPMENT_LABELS[eq]} ▸`}</Badge>
            </Pressable>
          ))}
        </View>
      </View>

      <Rule />

      {/* Instructions */}
      <View className="px-5 py-6">
        <Heading2 className="mb-4">How to perform</Heading2>
        {exercise.instructions.map((step, i) => (
          <View key={i} className="flex-row mb-3">
            <NumMono className="w-8 text-muted-fg dark:text-d-muted-fg">
              {String(i + 1).padStart(2, '0')}
            </NumMono>
            <BodyText className="flex-1">{step}</BodyText>
          </View>
        ))}
      </View>

      {exercise.notes && (
        <>
          <Rule />
          <View className="px-5 py-5">
            <Label className="mb-2">Cue</Label>
            <BodyText>{exercise.notes}</BodyText>
          </View>
        </>
      )}

      <Rule weight="thick" />

      <View className="px-5 py-6 gap-3">
        {isCustom && (
          <>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                haptic.light();
                router.push((`/library/custom-new?editId=${exercise.id}` as never));
              }}
            >
              Edit
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onPress={() => {
                if (
                  typeof window !== 'undefined' &&
                  typeof window.confirm === 'function' &&
                  !window.confirm(`Delete "${exercise.name}"? This cannot be undone.`)
                ) {
                  return;
                }
                haptic.warning();
                removeCustom(exercise.id);
                toast.show({ kind: 'success', message: 'Custom exercise deleted.' });
                router.back();
              }}
            >
              Delete
            </Button>
          </>
        )}
        <Button
          variant={isCustom ? 'secondary' : 'primary'}
          size="lg"
          fullWidth
          onPress={() => router.back()}
        >
          Back to library
        </Button>
      </View>
    </Screen>
  );
}

/**
 * Build the body-highlighter input array from our MuscleGroup primary/secondary lists.
 * Primary muscles get intensity 2 (full accent color). Secondary muscles get
 * intensity 1 (faded). If both lists hit the same library slug, we keep
 * the stronger (primary) entry.
 */
function buildBodyMapData(
  primary: MuscleGroup[],
  secondary: MuscleGroup[],
): ExtendedBodyPart[] {
  const map = new Map<Slug, number>();
  for (const m of primary) {
    const slug = BODY_HIGHLIGHTER_SLUG[m] as Slug | undefined;
    if (slug) map.set(slug, 2);
  }
  for (const m of secondary) {
    const slug = BODY_HIGHLIGHTER_SLUG[m] as Slug | undefined;
    if (slug && !map.has(slug)) map.set(slug, 1);
  }
  return Array.from(map.entries()).map(([slug, intensity]) => ({ slug, intensity }));
}
