import React, { useEffect, useMemo, useState } from 'react';
import { View, Pressable, ScrollView, Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Body,
  BodySm,
  Button,
  Caption,
  Card,
  Display,
  Heading2,
  Label,
  NumMono,
  Rule,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { buildExport, exportToJsonString } from '@/lib/export';

export default function ExportScreen() {
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();

  const [payload, setPayload] = useState(() => buildExport());
  const [json, setJson] = useState(() => exportToJsonString());

  // Recompute on mount so we capture the freshest state.
  useEffect(() => {
    setPayload(buildExport());
    setJson(exportToJsonString());
  }, []);

  const stats = useMemo(() => {
    return [
      { label: 'Sessions', value: payload.session.history.length },
      { label: 'Cardio sessions', value: payload.cardio.sessions.length },
      { label: 'Check-ins', value: Object.keys(payload.body.checkins).length },
      { label: 'Measurements', value: Object.keys(payload.body.measurements).length },
      { label: 'Coach threads', value: payload.coach.threads.length },
      { label: 'Mobility logs', value: payload.body.mobility.length },
    ];
  }, [payload]);

  const byteSize = useMemo(() => new Blob([json]).size, [json]);

  const onCopy = async () => {
    haptic.light();
    await Clipboard.setStringAsync(json);
    toast.show({ kind: 'success', message: 'Export JSON copied to clipboard.' });
  };

  const onShare = async () => {
    haptic.light();
    try {
      await Share.share({
        message: json,
        title: 'Anvil training export',
      });
    } catch {
      // user cancelled — silent
    }
  };

  const onDownload = () => {
    haptic.success();
    // Web-only path — Blob URL trigger
    if (typeof document !== 'undefined') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anvil-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.show({ kind: 'success', message: 'Download started.' });
    }
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Data export</Caption>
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
          <Display>Export.</Display>
          <BodySm className="mt-2">
            A single JSON blob with everything Anvil stores locally on this device. Copy it, share
            it, or download it on web.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Stats summary */}
        <View className="px-5 py-6">
          <Heading2 className="mb-3">In this export</Heading2>
          {stats.map((s) => (
            <View key={s.label} className="flex-row items-baseline py-1.5">
              <Label className="flex-1">{s.label}</Label>
              <NumMono>{s.value}</NumMono>
            </View>
          ))}
          <View className="mt-3 pt-3 border-t-2 border-fg/30 dark:border-d-fg/30 flex-row items-baseline">
            <Label className="flex-1">Total size</Label>
            <NumMono>{formatBytes(byteSize)}</NumMono>
          </View>
          <View className="flex-row items-baseline py-1.5">
            <Label className="flex-1">Schema</Label>
            <NumMono>{`v${payload.schemaVersion}`}</NumMono>
          </View>
        </View>

        <Rule />

        {/* Actions */}
        <View className="px-5 py-6 gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            hapticOnPress="light"
            onPress={onCopy}
          >
            Copy JSON to clipboard
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onPress={onShare}
          >
            Share…
          </Button>
          {Platform.OS === 'web' && (
            <Button
              variant="secondary"
              fullWidth
              hapticOnPress="success"
              onPress={onDownload}
            >
              Download as JSON file
            </Button>
          )}
        </View>

        <Rule />

        {/* Preview */}
        <View className="px-5 py-6">
          <Heading2 className="mb-3">Preview</Heading2>
          <Card variant="default" className="p-3">
            <Body className="font-mono text-body-sm" numberOfLines={20}>
              {json.slice(0, 800) + (json.length > 800 ? '\n…' : '')}
            </Body>
          </Card>
        </View>
      </ScrollView>
    </Screen>
  );
}

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}
