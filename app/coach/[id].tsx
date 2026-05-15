import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
  NumMono,
  Rule,
  useToast,
} from '@/components/ui';
import { CloseBrut } from '@/components/ui/icons/BrutalistIcons';
import { COACH_SYSTEM_PROMPT, useCoach } from '@/lib/store/coach';
import { generateStream, MissingGeminiKeyError } from '@/lib/gemini';
import { buildAthleteContext } from '@/lib/agent/context';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export default function CoachThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const toast = useToast();

  const thread = useCoach((s) => (id ? s.getThread(id) : undefined));
  const setThreadTitle = useCoach((s) => s.setThreadTitle);
  const addUserMessage = useCoach((s) => s.addUserMessage);
  const addModelMessage = useCoach((s) => s.addModelMessage);
  const appendToModelMessage = useCoach((s) => s.appendToModelMessage);
  const finishModelMessage = useCoach((s) => s.finishModelMessage);
  const errorModelMessage = useCoach((s) => s.errorModelMessage);
  const deleteThread = useCoach((s) => s.deleteThread);

  const [text, setText] = useState('');
  const [generating, setGenerating] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);

  const conversationPrompt = useMemo(() => {
    if (!thread) return '';
    // Send the conversation as flattened text. The first user message also
    // sets the title (truncated).
    const lines = thread.messages.map(
      (m) => `${m.role === 'user' ? 'Athlete' : 'Coach'}: ${m.content}`,
    );
    return lines.join('\n\n');
  }, [thread]);

  const send = useCallback(async () => {
    if (!thread || !text.trim() || generating) return;
    const content = text.trim();
    setText('');
    haptic.light();

    // Auto-title from the first user message.
    if (thread.messages.length === 0) {
      const title = content.length > 50 ? content.slice(0, 47) + '…' : content;
      setThreadTitle(thread.id, title);
    }

    addUserMessage(thread.id, content);
    const modelMsgId = addModelMessage(thread.id, true);
    setGenerating(true);

    // Inject athlete context (profile, recent training, PRs) so the model can
    // ground its response in the user's actual body. Context goes BEFORE the
    // conversation so the model treats it as background, not chat history.
    const context = buildAthleteContext();
    const fullPrompt =
      `${context}\n\n# CONVERSATION\n\n` +
      `${conversationPrompt}${conversationPrompt ? '\n\n' : ''}Athlete: ${content}\n\nCoach:`;

    try {
      const stream = generateStream(fullPrompt, {
        systemInstruction: COACH_SYSTEM_PROMPT,
      });
      for await (const chunk of stream) {
        appendToModelMessage(thread.id, modelMsgId, chunk);
      }
      finishModelMessage(thread.id, modelMsgId);
      haptic.success();
    } catch (err) {
      let message = 'Coach call failed. Try again.';
      if (err instanceof MissingGeminiKeyError) {
        message = 'Configure your Gemini key in Coach → AI settings.';
      } else if (err instanceof Error) {
        message = err.message;
      }
      errorModelMessage(thread.id, modelMsgId, message);
      haptic.error();
      toast.show({ kind: 'error', message });
    } finally {
      setGenerating(false);
    }
  }, [
    thread,
    text,
    generating,
    conversationPrompt,
    setThreadTitle,
    addUserMessage,
    addModelMessage,
    appendToModelMessage,
    finishModelMessage,
    errorModelMessage,
    toast,
  ]);

  if (!thread) {
    return (
      <Screen>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption>Coach</Caption>
          <Pressable onPress={() => router.back()} android_ripple={null} accessibilityLabel="Close" className="p-1">
            <CloseBrut size={22} color={colors.fg} strokeWidth={2.5} />
          </Pressable>
        </View>
        <Rule />
        <View className="px-5 py-12 items-center">
          <Heading2 className="mb-2">Conversation not found</Heading2>
          <View className="mt-4 w-full max-w-[280px]">
            <Button variant="primary" fullWidth onPress={() => router.back()}>
              Back
            </Button>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <Screen scroll={false}>
        <Rule weight="thick" />
        <View className="px-5 py-3 flex-row items-center justify-between">
          <Caption className="flex-1 mr-3" numberOfLines={1}>
            {thread.title}
          </Caption>
          <Pressable
            onPress={() => {
              haptic.medium();
              deleteThread(thread.id);
              router.back();
            }}
            android_ripple={null}
            accessibilityRole="button"
            accessibilityLabel="Delete conversation"
            className="px-2 py-1 border-2 border-fg dark:border-d-fg mr-2"
          >
            <Label>Delete</Label>
          </Pressable>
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

        {thread.messages.length === 0 && (
          <View className="px-5 pt-6 pb-4">
            <Display>Ask.</Display>
            <BodySm className="mt-2">
              Form cues, programming questions, exercise swaps. Keep it specific for better answers.
            </BodySm>
          </View>
        )}

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          className="flex-1"
        >
          {thread.messages.map((m) => (
            <View key={m.id} className="mb-4">
              <View className="flex-row items-center mb-1">
                <Label className={m.role === 'user' ? '' : 'text-accent dark:text-d-accent'}>
                  {m.role === 'user' ? 'You' : 'Coach'}
                </Label>
                <NumMono className="text-muted-fg dark:text-d-muted-fg ml-2">
                  {`${new Date(m.createdAt).getHours().toString().padStart(2, '0')}:${new Date(m.createdAt).getMinutes().toString().padStart(2, '0')}`}
                </NumMono>
                {m.pending ? (
                  <Badge className="ml-2">Streaming…</Badge>
                ) : m.error ? (
                  <Badge variant="destructive" className="ml-2">
                    Error
                  </Badge>
                ) : null}
              </View>
              <View
                className={`px-3 py-2 border-2 ${
                  m.role === 'user'
                    ? 'bg-surface border-fg dark:bg-d-surface dark:border-d-fg'
                    : 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg'
                }`}
              >
                <Body>{m.error ?? m.content ?? ''}</Body>
              </View>
            </View>
          ))}
        </ScrollView>

        <Rule />

        <View className="px-5 py-3 pb-5 gap-2">
          <Input
            value={text}
            onChangeText={setText}
            placeholder="Ask the coach…"
            multiline
            numberOfLines={2}
            accessibilityLabel="Chat input"
          />
          <Button
            variant="primary"
            fullWidth
            hapticOnPress={null}
            loading={generating}
            disabled={!text.trim() || generating}
            onPress={send}
          >
            {generating ? 'Coach is replying…' : 'Send'}
          </Button>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
