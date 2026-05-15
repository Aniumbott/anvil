import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  Badge,
  Body,
  BodySm,
  BottomSheet,
  Button,
  Card,
  Heading2,
  Input,
  Label,
  NumMono,
  Rule,
  useToast,
} from '@/components/ui';
import { swapExercise } from '@/lib/agent/swapExercise';
import { errorToMessage } from '@/lib/agent/types';
import { getExercise } from '@/lib/exerciseDb';
import { useSettings } from '@/lib/settings';
import { haptic } from '@/lib/haptics';
import type { Equipment } from '@/lib/types';

export type SwapExerciseSheetProps = {
  visible: boolean;
  /** id of the exercise being swapped FROM. */
  fromExerciseRef: string | null;
  /** Equipment the user has access to (from profile/settings/program). */
  equipment?: Equipment[];
  onClose: () => void;
  /** Called when the user picks a swap target. */
  onSwap: (newExerciseRef: string) => void;
};

const DEFAULT_EQUIPMENT: Equipment[] = [
  'barbell',
  'dumbbells',
  'machines',
  'cables',
  'bodyweight',
];

/**
 * Bottom-sheet UI that asks the user for a reason ("shoulder hurts", "no rack
 * today"), calls the swap agent, and renders 3 candidates with reasons. The
 * user taps one to confirm.
 */
export function SwapExerciseSheet({
  visible,
  fromExerciseRef,
  equipment,
  onClose,
  onSwap,
}: SwapExerciseSheetProps) {
  const toast = useToast();
  useSettings((s) => s.units.weight);

  const [reason, setReason] = useState('');
  const [working, setWorking] = useState(false);
  const [results, setResults] = useState<Array<{ exerciseRef: string; reason: string }>>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (visible) {
      setReason('');
      setResults([]);
      setDone(false);
    }
  }, [visible]);

  const fromExercise = fromExerciseRef ? getExercise(fromExerciseRef) : null;

  const onAsk = async () => {
    if (!fromExerciseRef) return;
    setWorking(true);
    haptic.light();
    const result = await swapExercise({
      exerciseRef: fromExerciseRef,
      reason: reason.trim(),
      equipment: equipment ?? DEFAULT_EQUIPMENT,
    });
    setWorking(false);
    if (!result.ok) {
      haptic.error();
      toast.show({ kind: 'error', message: errorToMessage(result.error) });
      return;
    }
    haptic.success();
    setResults(result.value.swaps);
    setDone(true);
  };

  const onPick = (newRef: string) => {
    haptic.heavy();
    onSwap(newRef);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Swap exercise">
      {fromExercise && (
        <View className="mb-4">
          <BodySm className="text-muted-fg dark:text-d-muted-fg">Currently doing</BodySm>
          <Label className="mt-1">{fromExercise.name}</Label>
        </View>
      )}

      {!done && (
        <>
          <Input
            label="Reason (optional)"
            value={reason}
            onChangeText={setReason}
            placeholder="shoulder hurts, no bench available, want something easier…"
            multiline
            numberOfLines={2}
            accessibilityLabel="Reason for swap"
            helper="Coach uses this to pick safer / easier / harder alternatives."
          />

          <View className="mt-5">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={working}
              disabled={working}
              hapticOnPress={null}
              onPress={onAsk}
            >
              {working ? 'Coach is thinking…' : 'Get suggestions ▸'}
            </Button>
          </View>
        </>
      )}

      {done && (
        <>
          <Rule weight="hairline" className="mb-4" />
          <Heading2 className="mb-3">Coach suggests</Heading2>
          {results.length === 0 ? (
            <Body className="text-muted-fg dark:text-d-muted-fg">No suggestions returned.</Body>
          ) : (
            results.map((s, i) => {
              const ex = getExercise(s.exerciseRef);
              if (!ex) return null;
              return (
                <Card key={s.exerciseRef} variant="default" className="p-4 mb-3">
                  <View className="flex-row items-baseline justify-between mb-2">
                    <View className="flex-row items-baseline gap-2 flex-1">
                      <NumMono className="text-muted-fg dark:text-d-muted-fg">
                        {String(i + 1).padStart(2, '0')}
                      </NumMono>
                      <Label className="flex-1">{ex.name}</Label>
                    </View>
                    {i === 0 ? <Badge variant="accent">Top pick</Badge> : null}
                  </View>
                  <Body className="text-muted-fg dark:text-d-muted-fg mb-3">{s.reason}</Body>
                  <Button
                    variant="primary"
                    fullWidth
                    hapticOnPress={null}
                    onPress={() => onPick(s.exerciseRef)}
                  >
                    Use this
                  </Button>
                </Card>
              );
            })
          )}

          <Button
            variant="ghost"
            fullWidth
            hapticOnPress="medium"
            onPress={() => {
              setDone(false);
              setResults([]);
            }}
          >
            Ask again with a different reason
          </Button>
        </>
      )}
    </BottomSheet>
  );
}
