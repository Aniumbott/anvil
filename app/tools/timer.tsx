import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Button,
  Caption,
  Display,
  Heading2,
  Label,
  NumMono,
  NumXL,
  Rule,
  SegmentedControl,
  Stepper,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

/**
 * Interval timer — Tabata / EMOM / AMRAP / custom.
 *
 *   Tabata: 8 × (20s work + 10s rest). 4 min total.
 *   EMOM: every-minute-on-the-minute. N rounds of 60s each.
 *   AMRAP: single descending countdown. As many rounds as possible.
 *   Custom: pick work, rest, rounds yourself.
 *
 * Phase changes fire haptic on native. Web is silent (no Vibration API in
 * a way that respects user preference here — keeps the timer purely visual).
 */

type Mode = 'tabata' | 'emom' | 'amrap' | 'custom';

const MODE_OPTIONS: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'tabata', label: 'Tabata' },
  { value: 'emom', label: 'EMOM' },
  { value: 'amrap', label: 'AMRAP' },
  { value: 'custom', label: 'Custom' },
];

const MODE_DESC: Record<Mode, string> = {
  tabata: '8 rounds · 20 s work / 10 s rest · 4 min total',
  emom: 'Every-minute-on-the-minute. Reset on the next minute.',
  amrap: 'Single descending timer. Count rounds completed.',
  custom: 'Pick work, rest, and rounds.',
};

type Config = {
  workSec: number;
  restSec: number;
  rounds: number;
};

function configFor(mode: Mode, custom: Config): Config {
  switch (mode) {
    case 'tabata':
      return { workSec: 20, restSec: 10, rounds: 8 };
    case 'emom':
      return { workSec: 60, restSec: 0, rounds: 10 };
    case 'amrap':
      // AMRAP doesn't really have rounds — single countdown.
      return { workSec: custom.workSec, restSec: 0, rounds: 1 };
    case 'custom':
      return custom;
  }
}

type Phase = 'idle' | 'work' | 'rest' | 'done';

export default function TimerScreen() {
  const router = useRouter();
  const colors = useColors();

  const [mode, setMode] = useState<Mode>('tabata');
  const [custom, setCustom] = useState<Config>({ workSec: 45, restSec: 15, rounds: 5 });
  const [amrapMinutes, setAmrapMinutes] = useState<number>(12);

  const activeConfig = useMemo(
    () =>
      mode === 'amrap'
        ? { workSec: amrapMinutes * 60, restSec: 0, rounds: 1 }
        : configFor(mode, custom),
    [mode, custom, amrapMinutes],
  );

  const [phase, setPhase] = useState<Phase>('idle');
  const [round, setRound] = useState<number>(0);
  const [remaining, setRemaining] = useState<number>(activeConfig.workSec);
  const [rounds, setRounds] = useState<number>(0); // for AMRAP

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset phase + remaining whenever the user changes mode while idle.
  useEffect(() => {
    if (phase === 'idle' || phase === 'done') {
      setPhase('idle');
      setRound(0);
      setRemaining(activeConfig.workSec);
      setRounds(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeConfig.workSec]);

  // Tick effect
  useEffect(() => {
    if (phase !== 'work' && phase !== 'rest') {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r > 1) return r - 1;
        // Phase transition
        haptic.medium();
        if (mode === 'amrap') {
          // Single phase — done when it hits 0
          setPhase('done');
          haptic.success();
          return 0;
        }
        if (phase === 'work') {
          if (activeConfig.restSec > 0) {
            setPhase('rest');
            return activeConfig.restSec;
          }
          // No rest: go to next round work or done
          if (round + 1 >= activeConfig.rounds) {
            setPhase('done');
            haptic.success();
            return 0;
          }
          setRound((n) => n + 1);
          return activeConfig.workSec;
        }
        // phase === 'rest'
        if (round + 1 >= activeConfig.rounds) {
          setPhase('done');
          haptic.success();
          return 0;
        }
        setRound((n) => n + 1);
        setPhase('work');
        return activeConfig.workSec;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [phase, mode, activeConfig.workSec, activeConfig.restSec, activeConfig.rounds, round]);

  const start = () => {
    haptic.success();
    setRound(0);
    setRemaining(activeConfig.workSec);
    setRounds(0);
    setPhase('work');
  };

  const pause = () => {
    haptic.light();
    setPhase('idle');
  };

  const reset = () => {
    haptic.light();
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setPhase('idle');
    setRound(0);
    setRemaining(activeConfig.workSec);
    setRounds(0);
  };

  const tickRound = () => {
    // For AMRAP, user taps to log a completed round
    if (mode === 'amrap' && phase === 'work') {
      haptic.success();
      setRounds((n) => n + 1);
    }
  };

  const phaseLabel =
    phase === 'idle'
      ? 'READY'
      : phase === 'done'
        ? 'DONE'
        : phase === 'work'
          ? mode === 'amrap'
            ? 'GO'
            : 'WORK'
          : 'REST';

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const formattedTime = `${minutes}:${String(seconds).padStart(2, '0')}`;

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Tools · Timer</Caption>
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
          <Display>Timer.</Display>
          <BodySm className="mt-2">{MODE_DESC[mode]}</BodySm>
        </View>

        <Rule weight="thick" />

        {/* Mode picker — disabled while running */}
        <View className="px-5 py-5">
          <Label className="mb-2">Mode</Label>
          <SegmentedControl
            options={MODE_OPTIONS}
            value={mode}
            onChange={(m) => {
              if (phase === 'work' || phase === 'rest') return;
              setMode(m);
            }}
            accessibilityLabel="Timer mode"
          />
        </View>

        <Rule />

        {/* Big countdown */}
        <Pressable
          onPress={tickRound}
          disabled={mode !== 'amrap' || phase !== 'work'}
          android_ripple={null}
          accessibilityRole={mode === 'amrap' ? 'button' : undefined}
          accessibilityLabel={mode === 'amrap' && phase === 'work' ? 'Tap to log a round' : undefined}
        >
          <View className="items-center py-10">
            <Badge
              variant={phase === 'work' || phase === 'done' ? 'accent' : 'default'}
            >
              {phaseLabel}
            </Badge>
            <NumXL className="text-[96px] leading-[96px] mt-4">{formattedTime}</NumXL>
            {mode === 'amrap' ? (
              <View className="mt-4 items-center">
                <NumMono className="text-base">{`Rounds: ${rounds}`}</NumMono>
                {phase === 'work' && (
                  <Caption className="text-muted-fg dark:text-d-muted-fg mt-1">
                    Tap anywhere to log
                  </Caption>
                )}
              </View>
            ) : (
              <NumMono className="mt-4 text-muted-fg dark:text-d-muted-fg">
                {`Round ${round + 1} / ${activeConfig.rounds}`}
              </NumMono>
            )}
          </View>
        </Pressable>

        {/* Custom config — only when mode=custom or amrap */}
        {(mode === 'custom' || mode === 'amrap') && phase === 'idle' && (
          <>
            <Rule />
            <View className="px-5 py-5 gap-5">
              {mode === 'amrap' ? (
                <View>
                  <Label className="mb-2">Total minutes</Label>
                  <Stepper
                    value={amrapMinutes}
                    onChange={(v) => setAmrapMinutes(Math.round(v))}
                    step={1}
                    min={1}
                    max={60}
                    unit="min"
                  />
                </View>
              ) : (
                <>
                  <View>
                    <Label className="mb-2">Work seconds</Label>
                    <Stepper
                      value={custom.workSec}
                      onChange={(v) => setCustom({ ...custom, workSec: Math.round(v) })}
                      step={5}
                      min={5}
                      max={600}
                      unit="s"
                    />
                  </View>
                  <View>
                    <Label className="mb-2">Rest seconds</Label>
                    <Stepper
                      value={custom.restSec}
                      onChange={(v) => setCustom({ ...custom, restSec: Math.round(v) })}
                      step={5}
                      min={0}
                      max={300}
                      unit="s"
                    />
                  </View>
                  <View>
                    <Label className="mb-2">Rounds</Label>
                    <Stepper
                      value={custom.rounds}
                      onChange={(v) => setCustom({ ...custom, rounds: Math.round(v) })}
                      step={1}
                      min={1}
                      max={30}
                      unit="rounds"
                    />
                  </View>
                </>
              )}
            </View>
          </>
        )}

        <Rule weight="thick" />

        {/* Controls */}
        <View className="px-5 py-6 gap-3">
          {phase === 'idle' ? (
            <Button variant="primary" size="lg" fullWidth onPress={start}>
              Start
            </Button>
          ) : phase === 'done' ? (
            <>
              <Heading2 className="mb-2 text-center">Finished.</Heading2>
              <Button variant="primary" size="lg" fullWidth onPress={reset}>
                Reset
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="lg" fullWidth onPress={pause}>
                Pause
              </Button>
              <Button variant="secondary" fullWidth onPress={reset}>
                Reset
              </Button>
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
