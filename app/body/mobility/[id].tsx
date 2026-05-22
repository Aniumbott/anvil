import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  CloseButton,
  Display,
  Heading2,
  Label,
  NumMono,
  NumXL,
  Rule,
  TickScale,
} from '@/components/ui';
import { getMobilityRoutineById as getMobilityRoutine } from '@/lib/repo/library';
import { useBody } from '@/lib/store/body';
import { useCustomMobility } from '@/lib/store/customMobility';
import { haptic } from '@/lib/haptics';

export default function MobilityRunScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const logMobility = useBody((s) => s.logMobility);
  const removeCustomMobility = useCustomMobility((s) => s.remove);

  const routine = id ? getMobilityRoutine(id) : undefined;
  const isCustom = Boolean(routine && routine.id.startsWith('custom-mob-'));

  const [running, setRunning] = useState(false);
  const [moveIndex, setMoveIndex] = useState(0);
  const [elapsedInMove, setElapsedInMove] = useState(0);
  const startedAtRef = useRef<number | null>(null);

  const totalDurationSec = useMemo(
    () => routine?.moves.reduce((s, m) => s + m.duration, 0) ?? 0,
    [routine],
  );
  const totalElapsed = useMemo(() => {
    if (!routine) return 0;
    const prior = routine.moves.slice(0, moveIndex).reduce((s, m) => s + m.duration, 0);
    return prior + elapsedInMove;
  }, [routine, moveIndex, elapsedInMove]);

  useEffect(() => {
    if (!running || !routine) return;
    const id = setInterval(() => {
      setElapsedInMove((e) => e + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running, routine, moveIndex]);

  useEffect(() => {
    if (!running || !routine) return;
    const current = routine.moves[moveIndex];
    if (!current) return;
    if (elapsedInMove >= current.duration) {
      if (moveIndex + 1 < routine.moves.length) {
        haptic.medium();
        setMoveIndex((i) => i + 1);
        setElapsedInMove(0);
      } else {
        // routine complete
        haptic.success();
        setRunning(false);
        if (startedAtRef.current) {
          logMobility(routine.id, totalDurationSec);
          startedAtRef.current = null;
        }
      }
    }
  }, [elapsedInMove, moveIndex, routine, running, logMobility, totalDurationSec]);

  if (!routine) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Mobility</Caption>
          <CloseButton hapticOnPress={null} />
        </View>
        <Rule />
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Not found</Heading2>
          <BodySm className="text-center">No routine matches that id.</BodySm>
        </View>
      </Screen>
    );
  }

  const currentMove = routine.moves[moveIndex];
  const remaining = currentMove ? Math.max(0, currentMove.duration - elapsedInMove) : 0;
  const moveProgress = currentMove ? elapsedInMove / currentMove.duration : 0;
  const totalProgress = totalDurationSec > 0 ? totalElapsed / totalDurationSec : 0;
  const finished = totalElapsed >= totalDurationSec;

  return (
    // Screen defaults to scroll=true — the previous scroll={false} cut off
    // the action buttons on smaller phones (same bug class as the cardio
    // interval timer). Let content overflow into scroll instead of crushing
    // the timer to fit.
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>{routine.name}</Caption>
        <CloseButton />
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-3">
        <View className="flex-row items-baseline justify-between">
          <Caption>
            {`Move ${moveIndex + 1} of ${routine.moves.length} · ${routine.category.toUpperCase()}`}
          </Caption>
          {isCustom && <Badge variant="accent">Custom</Badge>}
        </View>
        <Display className="mt-1">{currentMove?.name ?? 'Done'}</Display>
        {currentMove?.cue && (
          <Body className="mt-2 text-muted-fg dark:text-d-muted-fg">{currentMove.cue}</Body>
        )}
      </View>

      <Rule weight="thick" />

      {/* Big countdown. Tabular-nums keeps the digits from shifting width
          on each tick. 128px matches the cardio interval timer — readable
          from across a gym floor without dominating the layout. */}
      <View className="px-5 py-10 items-center">
        <NumXL
          className="text-[128px] leading-[120px]"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {remaining}
        </NumXL>
        <Body className="mt-3 text-muted-fg dark:text-d-muted-fg">
          seconds remaining
        </Body>
      </View>

      <View className="px-5 pb-4">
        <View className="mb-2 flex-row items-center justify-between">
          <Label className="text-muted-fg dark:text-d-muted-fg">Current move</Label>
          <NumMono>{`${Math.round(moveProgress * 100)}%`}</NumMono>
        </View>
        <TickScale ticks={20} filled={Math.round(moveProgress * 20)} />

        <View className="mb-2 mt-4 flex-row items-center justify-between">
          <Label className="text-muted-fg dark:text-d-muted-fg">Routine total</Label>
          <NumMono>{`${totalElapsed}/${totalDurationSec}s`}</NumMono>
        </View>
        <TickScale ticks={20} filled={Math.round(totalProgress * 20)} />
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-6 gap-3">
        {finished ? (
          <>
            <View className="items-center mb-2">
              <Badge variant="success">Complete</Badge>
            </View>
            <Button
              variant="primary"
              fullWidth
              hapticOnPress="success"
              onPress={() => {
                router.back();
              }}
            >
              Done
            </Button>
          </>
        ) : !running ? (
          <>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              hapticOnPress="heavy"
              onPress={() => {
                startedAtRef.current = Date.now();
                setRunning(true);
              }}
            >
              {moveIndex === 0 && elapsedInMove === 0 ? 'Start routine ▸' : 'Resume ▸'}
            </Button>
            {/* Configurability lives behind a secondary CTA so the primary
                Start affordance stays dominant. Customs get Edit; bundled
                routines get "Clone & edit" which copies the structure into
                a new custom the user can modify freely. Either path leads
                to /body/mobility/new with the right intent. */}
            {isCustom ? (
              <>
                <Button
                  variant="secondary"
                  fullWidth
                  hapticOnPress="light"
                  onPress={() => router.push((`/body/mobility/new?editId=${routine.id}`) as never)}
                >
                  Edit routine
                </Button>
                <Button
                  variant="ghost"
                  fullWidth
                  hapticOnPress="error"
                  onPress={() => {
                    removeCustomMobility(routine.id);
                    router.back();
                  }}
                >
                  Delete routine
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                fullWidth
                hapticOnPress="light"
                onPress={() => router.push((`/body/mobility/new?cloneId=${routine.id}`) as never)}
              >
                Clone & edit
              </Button>
            )}
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              fullWidth
              hapticOnPress="medium"
              onPress={() => {
                setRunning(false);
              }}
            >
              Pause
            </Button>
            <Button
              variant="ghost"
              fullWidth
              hapticOnPress="medium"
              onPress={() => {
                if (moveIndex + 1 < routine.moves.length) {
                  setMoveIndex((i) => i + 1);
                  setElapsedInMove(0);
                } else {
                  setElapsedInMove(currentMove?.duration ?? 0);
                }
              }}
            >
              Skip this move
            </Button>
          </>
        )}
      </View>
    </Screen>
  );
}
