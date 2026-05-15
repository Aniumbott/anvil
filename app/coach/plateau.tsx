import React, { useState } from 'react';
import { View, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  NumMono,
  Rule,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { useSession } from '@/lib/store/session';
import { detectPlateau } from '@/lib/agent/plateauBreaker';
import { errorToMessage } from '@/lib/agent/types';
import type { PlateauReport } from '@/lib/agent/schemas';
import { getExercise } from '@/lib/exerciseDb';

const RECOMMENDATION_LABELS: Record<PlateauReport['recommendation'], string> = {
  continue: 'Keep going',
  deload: 'Deload week',
  'variation-swap': 'Swap variation',
  'volume-cut': 'Cut volume',
  'volume-add': 'Add volume',
  'rest-week': 'Rest week',
};

export default function PlateauScreen() {
  const router = useRouter();
  const colors = useColors();
  const history = useSession((s) => s.history);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<PlateauReport | null>(null);

  const run = async () => {
    if (loading) return;
    setError(null);
    setReport(null);
    setLoading(true);
    haptic.medium();
    const result = await detectPlateau(history);
    setLoading(false);
    if (!result.ok) {
      setError(errorToMessage(result.error));
      return;
    }
    setReport(result.value);
    haptic.success();
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Coach · Plateau check</Caption>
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
          <Display>Stall check.</Display>
          <BodySm className="mt-2">
            The AI scans your recent 1RM trajectories for stalls and
            recommends an intervention.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {!report && !loading && (
          <View className="px-5 py-6 gap-3">
            <Card variant="default" className="p-4">
              <Heading2 className="mb-1">How it works</Heading2>
              <BodySm>
                We send a compact summary of your top-set 1RM per lift
                across the last 6-8 sessions. The AI flags lifts that
                haven't moved in 3+ sessions and prescribes a deload,
                variation swap, or volume adjustment.
              </BodySm>
            </Card>
            <Button variant="primary" size="lg" fullWidth onPress={run}>
              Run plateau check
            </Button>
            <Caption className="text-muted-fg dark:text-d-muted-fg text-center mt-1">
              Uses your Gemini key — set one in Settings if you haven't.
            </Caption>
          </View>
        )}

        {loading && (
          <View className="px-5 py-12 items-center">
            <ActivityIndicator size="large" />
            <Body className="mt-4">Analyzing trajectories…</Body>
            <Caption className="text-muted-fg dark:text-d-muted-fg mt-2">
              ~10-15 seconds.
            </Caption>
          </View>
        )}

        {error && (
          <View className="px-5 py-6 gap-3">
            <Card variant="default" className="p-4">
              <Caption className="text-accent mb-1">COULDN'T ANALYZE</Caption>
              <BodySm>{error}</BodySm>
            </Card>
            <Button variant="primary" fullWidth onPress={run}>
              Try again
            </Button>
          </View>
        )}

        {report && (
          <>
            <View className="px-5 py-6">
              <View className="flex-row items-baseline justify-between mb-3">
                <Heading2>Diagnosis</Heading2>
                <Badge
                  variant={
                    report.recommendation === 'continue'
                      ? 'success'
                      : report.recommendation === 'rest-week' ||
                          report.recommendation === 'deload'
                        ? 'accent'
                        : 'default'
                  }
                >
                  {RECOMMENDATION_LABELS[report.recommendation]}
                </Badge>
              </View>

              <Card variant="default" className="p-4 mb-4">
                <Body>{report.analysis}</Body>
                <Caption className="text-muted-fg dark:text-d-muted-fg mt-3">
                  {`Model confidence: ${report.confidence}`}
                </Caption>
              </Card>

              {report.stalledExercises.length > 0 && (
                <View className="mb-4">
                  <Caption className="text-muted-fg dark:text-d-muted-fg mb-2">
                    STALLED LIFTS
                  </Caption>
                  <View className="flex-row flex-wrap gap-2">
                    {report.stalledExercises.map((ref) => {
                      const ex = getExercise(ref);
                      return (
                        <Badge key={ref} variant="accent">
                          {ex?.name ?? ref}
                        </Badge>
                      );
                    })}
                  </View>
                </View>
              )}

              <Heading2 className="mb-3">Action plan</Heading2>
              {report.actionPlan.map((step, i) => (
                <View
                  key={i}
                  className="flex-row mb-3 pb-2 border-b-2 border-fg/10 dark:border-d-fg/10"
                >
                  <NumMono className="w-8 text-muted-fg dark:text-d-muted-fg">
                    {String(i + 1).padStart(2, '0')}
                  </NumMono>
                  <Body className="flex-1">{step}</Body>
                </View>
              ))}
            </View>

            <Rule weight="thick" />
            <View className="px-5 py-6 gap-3">
              <Button variant="primary" fullWidth onPress={run}>
                Re-run analysis
              </Button>
              <Button variant="secondary" fullWidth onPress={() => router.back()}>
                Back
              </Button>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
