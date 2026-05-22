import React, { useEffect, useMemo, useState } from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  CloseButton,
  Display,
  Heading2,
  Icon,
  Input,
  Label,
  NumMono,
  Rule,
  SegmentedControl,
  Stepper,
  useToast,
} from '@/components/ui';
import { useColors } from '@/design/theme';
import { useCustomMobility } from '@/lib/store/customMobility';
import { getMobilityRoutineById } from '@/lib/repo/library';
import type { MobilityMove, MobilityRoutine } from '@/data/mobility';

/**
 * Mobility routine builder + editor.
 *
 * Routes:
 *   /body/mobility/new                  fresh blank routine
 *   /body/mobility/new?editId=<id>      edit an existing custom routine
 *   /body/mobility/new?cloneId=<id>     duplicate any routine (bundled or
 *                                       custom) into a new custom for editing
 *
 * Bundled routines stay read-only forever — Clone & edit is the path users
 * take to "configure" them, which gets recorded as a brand-new custom
 * (id prefix `custom-mob-...`) so the original is preserved.
 */

type Category = MobilityRoutine['category'];

const CATEGORY_OPTIONS: ReadonlyArray<{ value: Category; label: string }> = [
  { value: 'warm-up', label: 'Warm-up' },
  { value: 'cool-down', label: 'Cool-down' },
  { value: 'recovery', label: 'Recovery' },
  { value: 'morning', label: 'Morning' },
];

const DEFAULT_MOVE: MobilityMove = { name: '', duration: 45, cue: '' };

export default function MobilityBuilderScreen() {
  const router = useRouter();
  const toast = useToast();
  const colors = useColors();
  const params = useLocalSearchParams<{ editId?: string; cloneId?: string }>();

  const addCustom = useCustomMobility((s) => s.add);
  const updateCustom = useCustomMobility((s) => s.update);

  const editingId = params.editId ?? null;
  const cloneSource = params.cloneId ? getMobilityRoutineById(params.cloneId) : undefined;
  const editSource = editingId ? getMobilityRoutineById(editingId) : undefined;

  const initial = useMemo<MobilityRoutine | undefined>(
    () => editSource ?? cloneSource,
    [editSource, cloneSource],
  );

  const [name, setName] = useState<string>(
    initial ? (cloneSource ? `${initial.name} (custom)` : initial.name) : '',
  );
  const [description, setDescription] = useState<string>(initial?.description ?? '');
  const [category, setCategory] = useState<Category>(initial?.category ?? 'warm-up');
  const [moves, setMoves] = useState<MobilityMove[]>(
    initial ? initial.moves.map((m) => ({ ...m })) : [{ ...DEFAULT_MOVE }],
  );

  // Re-seed state if the user navigates between editId / cloneId without
  // unmounting the screen (route param change without a remount).
  useEffect(() => {
    if (!initial) return;
    setName(cloneSource ? `${initial.name} (custom)` : initial.name);
    setDescription(initial.description);
    setCategory(initial.category);
    setMoves(initial.moves.map((m) => ({ ...m })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial?.id]);

  const totalSeconds = moves.reduce((s, m) => s + m.duration, 0);
  const validName = name.trim().length > 0;
  const validMoves = moves.length > 0 && moves.every((m) => m.name.trim().length > 0);
  const canSave = validName && validMoves;

  const updateMove = (index: number, patch: Partial<MobilityMove>) => {
    setMoves((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  };

  const removeMove = (index: number) => {
    setMoves((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const addMove = () => {
    // Clone the previous move's duration so the lifter doesn't retype the
    // common case of "all moves at 45 s". Name + cue still need to be set.
    const last = moves[moves.length - 1];
    setMoves((prev) => [
      ...prev,
      { name: '', duration: last?.duration ?? DEFAULT_MOVE.duration, cue: '' },
    ]);
  };

  const onSave = () => {
    if (!canSave) {
      toast.show({
        kind: 'warning',
        message: !validName
          ? 'Give the routine a name.'
          : 'Every move needs a name.',
      });
      return;
    }
    const cleaned: MobilityMove[] = moves.map((m) => ({
      name: m.name.trim(),
      duration: Math.max(5, Math.min(600, Math.round(m.duration))),
      ...(m.cue && m.cue.trim().length > 0 ? { cue: m.cue.trim() } : {}),
    }));
    const payload = {
      name: name.trim(),
      description: description.trim() || 'Custom mobility routine.',
      category,
      estimatedMinutes: Math.max(1, Math.round(cleaned.reduce((s, m) => s + m.duration, 0) / 60)),
      moves: cleaned,
    };
    if (editingId) {
      updateCustom(editingId, payload);
      toast.show({ kind: 'success', message: 'Routine updated.' });
    } else {
      addCustom(payload);
      toast.show({ kind: 'success', message: 'Routine saved.' });
    }
    router.back();
  };

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{editingId ? 'Edit routine' : cloneSource ? 'Clone routine' : 'New routine'}</Caption>
        <CloseButton />
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>{editingId ? 'Edit.' : 'Build.'}</Display>
        <BodySm className="mt-2">
          {editingId
            ? 'Tweak durations, swap moves, rename anything. Customs live on your device.'
            : 'A routine is a sequence of timed moves. Give it a name, set how long each move runs, and Anvil auto-advances when you press Start.'}
        </BodySm>
      </View>

      <Rule weight="thick" />

      {/* Basics */}
      <View className="px-5 py-5 gap-4">
        <View>
          <Label className="mb-2">Name</Label>
          <Input
            value={name}
            onChangeText={setName}
            placeholder="Post-squat unwind"
            maxLength={60}
            accessibilityLabel="Routine name"
          />
        </View>
        <View>
          <Label className="mb-2">Description (optional)</Label>
          <Input
            value={description}
            onChangeText={setDescription}
            placeholder="Hips and ankles after a heavy lower day."
            maxLength={140}
            multiline
            numberOfLines={2}
            accessibilityLabel="Routine description"
          />
        </View>
        <View>
          <Label className="mb-2">Category</Label>
          <SegmentedControl
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
            accessibilityLabel="Routine category"
          />
        </View>
      </View>

      <Rule weight="thick" />

      {/* Moves list */}
      <View className="px-5 py-5">
        <View className="flex-row items-baseline justify-between mb-3">
          <Heading2>Moves</Heading2>
          <View className="flex-row gap-2">
            <Badge>{`${moves.length}`}</Badge>
            <Badge>{`~${Math.max(1, Math.round(totalSeconds / 60))} min`}</Badge>
          </View>
        </View>

        {moves.map((m, i) => (
          <Card key={i} variant="default" className="mb-3 p-4">
            <View className="flex-row items-start justify-between mb-3">
              <NumMono className="text-muted-fg dark:text-d-muted-fg w-8 mt-1">
                {String(i + 1).padStart(2, '0')}
              </NumMono>
              <View className="flex-1 gap-3">
                <Input
                  value={m.name}
                  onChangeText={(v) => updateMove(i, { name: v })}
                  placeholder="Move name (e.g. cat-cow)"
                  maxLength={60}
                  accessibilityLabel={`Move ${i + 1} name`}
                />
                <Input
                  value={m.cue ?? ''}
                  onChangeText={(v) => updateMove(i, { cue: v })}
                  placeholder="Cue shown during the move (optional)"
                  maxLength={120}
                  accessibilityLabel={`Move ${i + 1} cue`}
                />
                <Stepper
                  label="Duration"
                  value={m.duration}
                  onChange={(v) => updateMove(i, { duration: Math.round(v) })}
                  step={5}
                  min={5}
                  max={600}
                  unit="s"
                />
              </View>
              <Pressable
                onPress={() => removeMove(i)}
                disabled={moves.length <= 1}
                android_ripple={null}
                accessibilityRole="button"
                accessibilityLabel={`Remove move ${i + 1}`}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                className={`p-1 ml-2 mt-1 ${moves.length <= 1 ? 'opacity-30' : ''}`}
              >
                <Icon icon={Trash2} size={18} color={colors.destructive} />
              </Pressable>
            </View>
          </Card>
        ))}

        <Button
          variant="secondary"
          fullWidth
          hapticOnPress="light"
          onPress={addMove}
        >
          + Add move
        </Button>
      </View>

      <Rule weight="thick" />

      {/* Actions */}
      <View className="px-5 py-6 gap-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          hapticOnPress="success"
          disabled={!canSave}
          onPress={onSave}
        >
          {editingId ? 'Save changes' : 'Save routine'}
        </Button>
        <Button variant="ghost" fullWidth hapticOnPress="light" onPress={() => router.back()}>
          Cancel
        </Button>
        {!canSave && (
          <Body className="text-center text-muted-fg dark:text-d-muted-fg">
            Name the routine and every move before saving.
          </Body>
        )}
      </View>
    </Screen>
  );
}
