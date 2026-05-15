import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Body,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  NumMono,
  NumXL,
  Rule,
  Stepper,
  TickScale,
  RpePicker,
  PrFlash,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useSession } from '@/lib/store/session';
import { getExercise } from '@/lib/exerciseDb';
import { useColors } from '@/design/theme';
import { useSettings } from '@/lib/settings';
import { formatWeight, kgToLb, lbToKg } from '@/lib/units';
import { haptic } from '@/lib/haptics';
import { useKeyboardShortcuts } from '@/lib/useKeyboardShortcuts';
import { MUSCLE_LABELS, EQUIPMENT_LABELS } from '@/lib/types';
import { SwapExerciseSheet } from '@/components/SwapExerciseSheet';

export default function ActiveSessionScreen() {
  const router = useRouter();
  const colors = useColors();
  const weightUnit = useSettings((s) => s.units.weight);

  const active = useSession((s) => s.active);
  const history = useSession((s) => s.history);
  const logSet = useSession((s) => s.logSet);
  const skipSet = useSession((s) => s.skipSet);
  const completeSession = useSession((s) => s.complete);
  const abandonSession = useSession((s) => s.abandon);
  const stopRest = useSession((s) => s.stopRest);
  const swapCurrentExercise = useSession((s) => s.swapCurrentExercise);

  const [swapOpen, setSwapOpen] = useState(false);

  const currentExercise = active?.plannedExercises[active.currentExerciseIndex];
  const exerciseDef = currentExercise
    ? getExercise(currentExercise.exerciseRef)
    : undefined;
  const plannedSet =
    currentExercise?.sets[active?.currentSetIndex ?? 0] ?? null;

  // Local input state — initialized from the planned set, then user-edited.
  // When no planned weight, default to the smallest reasonable starter in
  // the user's preferred unit (2.5 kg or 5 lb). Using 0 was a footgun —
  // it rendered as "BW" everywhere and confused new users.
  const defaultStarterKg = weightUnit === 'lb' ? lbToKg(5) : 2.5;
  const [weightKg, setWeightKg] = useState<number>(plannedSet?.weightKg ?? defaultStarterKg);
  const [reps, setReps] = useState<number>(plannedSet?.reps ?? 8);
  const [rpe, setRpe] = useState<number | undefined>(undefined);
  const [prFlashOn, setPrFlashOn] = useState<boolean>(false);

  const handleLogSet = () => {
    const isPr = logSet({ weightKg, reps, rpe });
    if (isPr) {
      setTimeout(() => haptic.success(), 80);
      setPrFlashOn(true);
    }
    return isPr;
  };

  // Stable identity — passing an inline `() => setPrFlashOn(false)` to
  // PrFlash makes its useEffect re-fire on every render of this screen
  // (the timer-driven duration counter triggers a re-render every 1 s),
  // which restarts the flash animation repeatedly.
  const handlePrFlashDone = useCallback(() => {
    setPrFlashOn(false);
  }, []);

  // When the cursor moves to a new set, refresh local inputs to the new plan.
  useEffect(() => {
    if (plannedSet) {
      // If the plan explicitly says 0 (bodyweight exercise), honor it.
      // If plannedSet.weightKg is undefined or NaN, fall back to the
      // unit-aware starter weight rather than 0.
      const next = Number.isFinite(plannedSet.weightKg) ? plannedSet.weightKg : defaultStarterKg;
      setWeightKg(next);
      setReps(plannedSet.reps);
      setRpe(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.currentExerciseIndex, active?.currentSetIndex]);

  // Rest timer ticker. We don't store countdown state in Zustand — we render
  // from a clock that ticks every 250ms while a restEndsAt exists.
  const restEndsAt = active?.restEndsAt ?? null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!restEndsAt) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [restEndsAt]);
  const restRemainingMs = restEndsAt ? Math.max(0, restEndsAt - now) : 0;
  const restActive = restEndsAt !== null && restRemainingMs > 0;

  // Fire a haptic + auto-stop when rest finishes.
  const [restFiredDone, setRestFiredDone] = useState(false);
  useEffect(() => {
    if (restEndsAt && restRemainingMs === 0 && !restFiredDone) {
      haptic.heavy();
      setRestFiredDone(true);
      stopRest();
    }
    if (!restEndsAt && restFiredDone) setRestFiredDone(false);
  }, [restEndsAt, restRemainingMs, restFiredDone, stopRest]);

  // Recent top-sets for THIS exercise from prior completed sessions.
  const recentForExercise = useMemo(() => {
    if (!currentExercise) return [];
    const out: Array<{
      sessionDate: number;
      reps: number;
      weightKg: number;
      isPr?: boolean;
    }> = [];
    for (const sess of history) {
      for (const ex of sess.loggedExercises) {
        if (ex.exerciseRef !== currentExercise.exerciseRef) continue;
        const top = [...ex.sets].sort(
          (a, b) => b.weightKg - a.weightKg || b.reps - a.reps,
        )[0];
        if (top) {
          out.push({
            sessionDate: sess.startedAt,
            reps: top.reps,
            weightKg: top.weightKg,
            isPr: top.isPr,
          });
        }
        break;
      }
      if (out.length >= 3) break;
    }
    return out;
  }, [history, currentExercise]);

  if (!active || !currentExercise) {
    return <NoActiveSession onClose={() => router.back()} />;
  }

  const totalExercises = active.plannedExercises.length;
  const exNumber = active.currentExerciseIndex + 1;
  const totalSets = currentExercise.sets.length;
  const setNumber = (active.currentSetIndex ?? 0) + 1;
  const allComplete = active.loggedExercises.every((e) => e.completed);
  const currentLoggedSets =
    active.loggedExercises[active.currentExerciseIndex]?.sets ?? [];

  // Web keyboard shortcuts for the most-used actions while training.
  useKeyboardShortcuts(
    {
      ' ': (e) => {
        e.preventDefault();
        if (allComplete) return;
        handleLogSet();
      },
      Enter: (e) => {
        e.preventDefault();
        if (allComplete) return;
        handleLogSet();
      },
      s: () => {
        if (allComplete) return;
        skipSet();
      },
      ArrowUp: (e) => {
        e.preventDefault();
        setReps((r) => Math.min(r + 1, 50));
      },
      ArrowDown: (e) => {
        e.preventDefault();
        setReps((r) => Math.max(r - 1, 1));
      },
      ArrowRight: (e) => {
        e.preventDefault();
        const step = weightUnit === 'lb' ? lbToKg(5) : 2.5;
        setWeightKg((w) => Math.min(w + step, 1000));
      },
      ArrowLeft: (e) => {
        e.preventDefault();
        const step = weightUnit === 'lb' ? lbToKg(5) : 2.5;
        setWeightKg((w) => Math.max(w - step, 0));
      },
    },
    !allComplete,
  );

  return (
    <Screen scroll={false}>
      <PrFlash visible={prFlashOn} onDone={handlePrFlashDone} />
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{active.workoutName}</Caption>
        <Pressable
          onPress={() => {
            haptic.light();
            router.back();
          }}
          android_ripple={null}
          accessibilityLabel="Close active session"
          className="p-1"
        >
          <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
      <Rule />

      {restActive && (
        <View className="bg-accent dark:bg-d-accent border-b-2 border-fg dark:border-d-border px-5 py-3 flex-row items-center justify-between">
          <View>
            <Label className="text-accent-fg dark:text-d-accent-fg">Resting</Label>
            <NumMono className="text-accent-fg dark:text-d-accent-fg mt-0.5">
              {formatMs(restRemainingMs)}
            </NumMono>
          </View>
          <Pressable
            onPress={() => {
              haptic.light();
              stopRest();
            }}
            android_ripple={null}
            accessibilityLabel="Skip rest"
            accessibilityRole="button"
            className="px-3 py-2 border-2 border-accent-fg dark:border-d-accent-fg"
          >
            <Label className="text-accent-fg dark:text-d-accent-fg">Skip rest</Label>
          </Pressable>
        </View>
      )}

      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Exercise hero */}
        <View className="px-5 pt-6 pb-3">
          <Caption>
            Exercise {String(exNumber).padStart(2, '0')} of{' '}
            {String(totalExercises).padStart(2, '0')}
          </Caption>
          <Display className="mt-1">{exerciseDef?.name ?? currentExercise.exerciseRef}</Display>
          <View className="mt-2 flex-row flex-wrap gap-2">
            {exerciseDef?.primaryMuscles[0] && (
              <Badge>{MUSCLE_LABELS[exerciseDef.primaryMuscles[0]]}</Badge>
            )}
            {exerciseDef?.equipment[0] && (
              <Badge>{EQUIPMENT_LABELS[exerciseDef.equipment[0]]}</Badge>
            )}
          </View>
          <View className="mt-4">
            <Pressable
              onPress={() => {
                haptic.light();
                setSwapOpen(true);
              }}
              android_ripple={null}
              accessibilityRole="button"
              accessibilityLabel="Swap this exercise with AI Coach"
              className="px-3 py-2 border-2 border-fg dark:border-d-fg self-start"
            >
              <Label>Swap with Coach ↻</Label>
            </Pressable>
          </View>
        </View>

        <Rule weight="thick" />

        {/* Set readout */}
        <View className="px-5 py-5">
          <View className="flex-row items-baseline justify-between mb-2">
            <Caption>
              Set {setNumber} of {totalSets}
            </Caption>
            {plannedSet ? (
              <NumMono className="text-muted-fg dark:text-d-muted-fg">
                {plannedSet.weightKg
                  ? `planned ${plannedSet.reps} × ${formatWeight(plannedSet.weightKg, weightUnit)}`
                  : `planned ${plannedSet.reps} × —`}
              </NumMono>
            ) : null}
          </View>
          <View className="flex-row items-baseline">
            <NumXL className="text-[80px] leading-[72px]">
              {formatWeight(weightKg, weightUnit, { withUnit: false })}
            </NumXL>
            <NumMono className="ml-3 mb-1">{weightUnit}</NumMono>
          </View>
          <View className="flex-row items-baseline mt-1">
            <Heading2>×</Heading2>
            <Heading2 className="ml-3">{reps}</Heading2>
            <BodySm className="ml-2">reps</BodySm>
          </View>
        </View>

        <Rule />

        {/* Sets logged so far in this exercise */}
        {currentLoggedSets.length > 0 && (
          <View className="px-5 py-4">
            <Label className="mb-3 text-muted-fg dark:text-d-muted-fg">This exercise</Label>
            {currentLoggedSets.map((s, i) => (
              <View key={i} className="flex-row items-center py-1.5">
                <NumMono className="text-muted-fg dark:text-d-muted-fg w-8">
                  {String(i + 1).padStart(2, '0')}
                </NumMono>
                <NumMono className="flex-1">
                  {`${s.reps} × ${formatWeight(s.weightKg, weightUnit)}`}
                </NumMono>
                {s.rpe !== undefined && (
                  <NumMono className="text-muted-fg dark:text-d-muted-fg mr-2">
                    {`RPE ${s.rpe.toFixed(1)}`}
                  </NumMono>
                )}
                {s.isPr && <Badge variant="accent">PR</Badge>}
              </View>
            ))}
            <Rule weight="hairline" className="mt-3" />
          </View>
        )}

        {/* History across prior sessions */}
        {recentForExercise.length > 0 && (
          <View className="px-5 py-4">
            <Label className="mb-3 text-muted-fg dark:text-d-muted-fg">
              {`Last ${recentForExercise.length} session${
                recentForExercise.length === 1 ? '' : 's'
              }`}
            </Label>
            {recentForExercise.map((h, i) => (
              <View key={i} className="flex-row items-center py-1.5">
                <NumMono className="text-muted-fg dark:text-d-muted-fg w-16">
                  {formatDate(h.sessionDate)}
                </NumMono>
                <NumMono className="flex-1">
                  {`${h.reps} × ${formatWeight(h.weightKg, weightUnit)}`}
                </NumMono>
                {h.isPr && <Badge variant="accent">PR</Badge>}
              </View>
            ))}
            <Rule weight="hairline" className="mt-3" />
          </View>
        )}

        <Rule weight="thick" />

        {/* Inputs */}
        <View className="px-5 py-5 gap-5">
          <Stepper
            label={`Weight (${weightUnit})`}
            value={
              weightUnit === 'lb'
                ? Math.round(kgToLb(weightKg) * 2) / 2
                : weightKg
            }
            onChange={(v) =>
              setWeightKg(weightUnit === 'lb' ? lbToKg(v) : v)
            }
            step={weightUnit === 'lb' ? 5 : 2.5}
            min={0}
            max={weightUnit === 'lb' ? 2000 : 1000}
            unit={weightUnit}
          />

          <Stepper
            label="Reps"
            value={reps}
            onChange={(v) => setReps(Math.round(v))}
            step={1}
            min={1}
            max={50}
          />

          <RpePicker value={rpe} onChange={setRpe} label="RPE (optional)" />

          {rpe !== undefined && (
            <View>
              <View className="flex-row items-center justify-between mb-2">
                <Label className="text-muted-fg dark:text-d-muted-fg">Effort scale</Label>
                <NumMono>{`${rpe.toFixed(1)} / 10`}</NumMono>
              </View>
              <TickScale ticks={20} filled={Math.round((rpe / 10) * 20)} />
            </View>
          )}
        </View>

        <Rule weight="thick" />

        {/* Actions */}
        <View className="px-5 py-6 gap-3">
          {allComplete ? (
            <>
              <Card variant="default" className="p-4">
                <Body className="text-center">
                  All planned sets logged. Complete the session to save it to history.
                </Body>
              </Card>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                hapticOnPress="success"
                onPress={() => {
                  haptic.success();
                  completeSession();
                  router.replace('/(tabs)/train');
                }}
              >
                Complete session
              </Button>
              <Button
                variant="ghost"
                fullWidth
                onPress={() => {
                  haptic.medium();
                  abandonSession();
                  router.replace('/(tabs)/train');
                }}
              >
                Discard
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                hapticOnPress="heavy"
                onPress={handleLogSet}
              >
                Log set ▸
              </Button>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Button
                    variant="secondary"
                    fullWidth
                    hapticOnPress="medium"
                    onPress={skipSet}
                  >
                    Skip
                  </Button>
                </View>
                <View className="flex-1">
                  <Button
                    variant="secondary"
                    fullWidth
                    hapticOnPress="medium"
                    onPress={() => {
                      abandonSession();
                      router.replace('/(tabs)/train');
                    }}
                  >
                    End
                  </Button>
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <SwapExerciseSheet
        visible={swapOpen}
        fromExerciseRef={currentExercise.exerciseRef}
        equipment={exerciseDef?.equipment ?? []}
        onClose={() => setSwapOpen(false)}
        onSwap={(newRef) => swapCurrentExercise(newRef)}
      />
    </Screen>
  );
}

function NoActiveSession({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Active session</Caption>
      </View>
      <Rule />
      <View className="px-5 pt-6 pb-4">
        <Display>No session.</Display>
        <BodySm className="mt-2">
          Build a workout in Plan, then tap Start session ▸.
        </BodySm>
      </View>
      <Rule weight="thick" />
      <View className="px-5 py-6 gap-3">
        <Button variant="primary" fullWidth onPress={() => router.push('/builder')}>
          Open builder
        </Button>
        <Button variant="ghost" fullWidth onPress={onClose}>
          Back
        </Button>
      </View>
    </Screen>
  );
}

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}
