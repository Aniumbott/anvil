import React, { useEffect, useMemo, useState } from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  Button,
  Caption,
  Display,
  Heading2,
  Label,
  NumMono,
  NumXL,
  Rule,
  Stepper,
  TickScale,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useCardio } from '@/lib/store/cardio';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

/**
 * Brutalist interval timer.
 *
 * Configure ROUNDS × WORK seconds / REST seconds. Tap Start.
 * The timer counts the active block (WORK or REST) and auto-advances
 * with a medium haptic; routine end emits success + logs a cardio session.
 */
export default function CardioIntervalTimerScreen() {
  const router = useRouter();
  const colors = useColors();
  const log = useCardio((s) => s.log);

  const [rounds, setRounds] = useState<number>(8);
  const [workSec, setWorkSec] = useState<number>(40);
  const [restSec, setRestSec] = useState<number>(20);

  const [running, setRunning] = useState(false);
  const [roundIndex, setRoundIndex] = useState(0); // 0-based
  const [phase, setPhase] = useState<'work' | 'rest' | 'done'>('work');
  const [elapsed, setElapsed] = useState(0);

  const currentDuration = phase === 'work' ? workSec : restSec;
  const remaining = Math.max(0, currentDuration - elapsed);

  const totalDuration = useMemo(() => rounds * workSec + (rounds - 1) * restSec, [rounds, workSec, restSec]);
  const totalElapsed = useMemo(() => {
    if (phase === 'done') return totalDuration;
    let acc = roundIndex * (workSec + restSec);
    if (phase === 'work') acc += elapsed;
    if (phase === 'rest') acc += workSec + elapsed;
    return Math.min(acc, totalDuration);
  }, [phase, roundIndex, elapsed, workSec, restSec, totalDuration]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    if (elapsed < currentDuration) return;
    // Phase complete — advance
    if (phase === 'work') {
      if (roundIndex + 1 >= rounds) {
        // No more rounds, done
        haptic.success();
        setPhase('done');
        setRunning(false);
        log({
          sport: 'hiit',
          startedAt: Date.now() - totalDuration * 1000,
          durationSeconds: totalDuration,
          intervals: Array.from({ length: rounds }, () => ({
            durationSeconds: workSec,
            rest: restSec,
          })),
          notes: `${rounds} × ${workSec}s work / ${restSec}s rest`,
        });
        return;
      }
      // Switch to rest
      haptic.medium();
      setPhase('rest');
      setElapsed(0);
    } else {
      // Rest done — advance round
      haptic.medium();
      setPhase('work');
      setRoundIndex((r) => r + 1);
      setElapsed(0);
    }
  }, [elapsed, currentDuration, phase, roundIndex, rounds, running, workSec, restSec, log, totalDuration]);

  const reset = () => {
    setRunning(false);
    setRoundIndex(0);
    setPhase('work');
    setElapsed(0);
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Interval timer</Caption>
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

      <View className="px-5 pt-6 pb-3">
        <Caption>
          {phase === 'done'
            ? 'COMPLETE'
            : `Round ${roundIndex + 1} of ${rounds} · ${phase.toUpperCase()}`}
        </Caption>
        <Display className="mt-1">
          {phase === 'done' ? 'Done.' : phase === 'work' ? 'Work.' : 'Rest.'}
        </Display>
      </View>

      <Rule weight="thick" />

      {/* Big countdown display. Cardio timer is single-mode (rounds × work /
          rest) and this is the primary thing on screen during a session —
          gets the largest type-scale so it's legible at arm's length on a
          gym floor. Tabular-nums prevents the digits from shifting width
          on each tick. */}
      <View className="px-5 py-10 items-center">
        <NumXL
          className="text-[128px] leading-[120px]"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {remaining}
        </NumXL>
        <Body className="mt-4 text-muted-fg dark:text-d-muted-fg">
          seconds remaining
        </Body>
      </View>

      <View className="px-5 pb-4">
        <View className="mb-2 flex-row items-center justify-between">
          <Label className="text-muted-fg dark:text-d-muted-fg">Current</Label>
          <NumMono>{`${elapsed} / ${currentDuration}s`}</NumMono>
        </View>
        <TickScale ticks={20} filled={Math.round((elapsed / currentDuration) * 20)} />

        <View className="mb-2 mt-4 flex-row items-center justify-between">
          <Label className="text-muted-fg dark:text-d-muted-fg">Routine total</Label>
          <NumMono>{`${totalElapsed} / ${totalDuration}s`}</NumMono>
        </View>
        <TickScale ticks={20} filled={Math.round((totalElapsed / totalDuration) * 20)} />
      </View>

      <Rule />

      {/* Config (visible when stopped) */}
      {!running && phase !== 'done' && (
        <View className="px-5 py-5 gap-5">
          <Heading2>Setup</Heading2>
          <Stepper
            label="Rounds"
            value={rounds}
            onChange={(v) => setRounds(Math.max(1, Math.round(v)))}
            step={1}
            min={1}
            max={50}
          />
          <Stepper
            label="Work (sec)"
            value={workSec}
            onChange={(v) => setWorkSec(Math.max(5, Math.round(v)))}
            step={5}
            min={5}
            max={600}
            unit="s"
          />
          <Stepper
            label="Rest (sec)"
            value={restSec}
            onChange={(v) => setRestSec(Math.max(0, Math.round(v)))}
            step={5}
            min={0}
            max={600}
            unit="s"
          />
          <View className="flex-row items-center justify-between pt-2">
            <Body className="text-muted-fg dark:text-d-muted-fg">Total</Body>
            <NumMono>{`${rounds * workSec + (rounds - 1) * restSec}s`}</NumMono>
          </View>
        </View>
      )}

      <Rule weight="thick" />

      <View className="px-5 py-6 gap-3">
        {phase === 'done' ? (
          <>
            <View className="items-center mb-2">
              <Badge variant="success">Saved to history</Badge>
            </View>
            <Button
              variant="primary"
              fullWidth
              hapticOnPress="success"
              onPress={() => router.back()}
            >
              Done
            </Button>
          </>
        ) : !running ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            hapticOnPress="heavy"
            onPress={() => setRunning(true)}
          >
            {roundIndex === 0 && elapsed === 0 ? 'Start ▸' : 'Resume ▸'}
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              fullWidth
              hapticOnPress="medium"
              onPress={() => setRunning(false)}
            >
              Pause
            </Button>
            <Button variant="ghost" fullWidth hapticOnPress="medium" onPress={reset}>
              Reset
            </Button>
          </>
        )}
      </View>
    </Screen>
  );
}
