import React, { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  Body,
  BodySm,
  Button,
  Caption,
  Display,
  Heading2,
  Input,
  Label,
  Rule,
  SegmentedControl,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import {
  clearKey,
  getPreferredModel,
  readKey,
  setPreferredModel,
  validateKey,
  writeKey,
  type GeminiModel,
} from '@/lib/gemini';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

const MODEL_OPTIONS: ReadonlyArray<{ value: GeminiModel; label: string }> = [
  { value: 'gemini-2.5-flash-lite', label: 'Flash-Lite' },
  { value: 'gemini-2.5-flash', label: 'Flash' },
];

export default function CoachKeyScreen() {
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();

  const [currentKey, setCurrentKey] = useState<string | null>(null);
  const [newKey, setNewKey] = useState('');
  const [model, setModel] = useState<GeminiModel>('gemini-2.5-flash-lite');
  const [validating, setValidating] = useState(false);
  const [status, setStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');

  useEffect(() => {
    void readKey().then((k) => setCurrentKey(k));
    void getPreferredModel().then((m) => setModel(m));
  }, []);

  const hasKey = Boolean(currentKey);

  const onSave = async () => {
    if (!newKey.trim()) return;
    setValidating(true);
    setStatus('idle');
    const ok = await validateKey(newKey.trim());
    setValidating(false);
    if (ok) {
      await writeKey(newKey.trim());
      setCurrentKey(newKey.trim());
      setNewKey('');
      setStatus('valid');
      haptic.success();
      toast.show({ kind: 'success', message: 'Gemini key saved and validated.' });
    } else {
      setStatus('invalid');
      haptic.error();
      toast.show({
        kind: 'error',
        message: 'Validation failed. Check the key and your network.',
      });
    }
  };

  const onClear = async () => {
    await clearKey();
    setCurrentKey(null);
    setStatus('idle');
    haptic.medium();
    toast.show({ kind: 'info', message: 'Gemini key removed.' });
  };

  const onModelChange = async (m: GeminiModel) => {
    haptic.selection();
    setModel(m);
    await setPreferredModel(m);
  };

  const openAiStudio = () => {
    haptic.light();
    void Linking.openURL('https://aistudio.google.com/apikey');
  };

  return (
    <Screen scroll={false}>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>AI · Gemini setup</Caption>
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
          <Display>AI key.</Display>
          <BodySm className="mt-2">
            Anvil uses Gemini for personalization and Q&A. Free key from Google AI Studio —
            stored locally on this device, never sent anywhere except Google.
          </BodySm>
        </View>

        <Rule weight="thick" />

        {/* Status */}
        <View className="px-5 py-5">
          <View className="flex-row items-baseline justify-between mb-2">
            <Heading2>Status</Heading2>
            {hasKey ? <Badge variant="success">Configured</Badge> : <Badge>Not set</Badge>}
          </View>
          {hasKey && currentKey ? (
            <BodySm className="text-muted-fg dark:text-d-muted-fg">
              {`Key ending …${currentKey.slice(-4)} is active.`}
            </BodySm>
          ) : (
            <BodySm className="text-muted-fg dark:text-d-muted-fg">
              No key configured. Paste an AI Studio key below to enable Coach features.
            </BodySm>
          )}
        </View>

        <Rule />

        {/* Key entry */}
        <View className="px-5 py-5 gap-3">
          <Heading2>Set key</Heading2>
          <Input
            value={newKey}
            onChangeText={setNewKey}
            placeholder="AIza…"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            accessibilityLabel="Gemini API key"
            helper="Validated against the API on save."
            error={status === 'invalid' ? 'Validation failed. Check the key.' : undefined}
          />
          <Button
            variant="primary"
            fullWidth
            hapticOnPress="success"
            loading={validating}
            disabled={!newKey.trim() || validating}
            onPress={onSave}
          >
            {validating ? 'Validating…' : hasKey ? 'Replace key' : 'Save key'}
          </Button>
          <Button variant="ghost" fullWidth onPress={openAiStudio}>
            Get a free key from AI Studio ↗
          </Button>
        </View>

        {hasKey && (
          <>
            <Rule />
            <View className="px-5 py-5 gap-3">
              <Heading2>Model</Heading2>
              <Body className="text-muted-fg dark:text-d-muted-fg">
                Flash-Lite is the cheapest and most generous on the free tier. Flash is more
                capable but uses quota faster.
              </Body>
              <SegmentedControl
                options={MODEL_OPTIONS}
                value={model}
                onChange={onModelChange}
                accessibilityLabel="Preferred Gemini model"
              />
            </View>

            <Rule />

            <View className="px-5 py-5">
              <Button
                variant="destructive"
                fullWidth
                hapticOnPress="medium"
                onPress={onClear}
              >
                Remove key from this device
              </Button>
            </View>
          </>
        )}

        <Rule weight="thick" />

        <View className="px-5 py-5">
          <Label className="mb-2">Where's my data?</Label>
          <Body className="text-muted-fg dark:text-d-muted-fg">
            Your chats stay on this device. Each Gemini call sends only the system prompt and
            the conversation, with no Anvil session data unless you paste it in.
          </Body>
        </View>
      </ScrollView>
    </Screen>
  );
}
