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
  Markdown,
  NumMono,
  Rule,
  useToast,
} from '@/components/ui';
import { CloseButton } from '@/components/ui';
import { COACH_SYSTEM_PROMPT, useCoach } from '@/lib/store/coach';
import {
  generate,
  GeminiEmptyResponseError,
  GeminiTimeoutError,
  MissingGeminiKeyError,
} from '@/lib/gemini';
import { buildAthleteContext, ContextNotReadyError } from '@/lib/agent/context';
import { haptic } from '@/lib/haptics';

export default function CoachThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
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

    try {
      // Inject athlete context (profile, recent training, PRs) so the model
      // can ground its response in the user's actual body. Context goes
      // BEFORE the conversation so the model treats it as background, not
      // chat history. buildAthleteContext throws ContextNotReadyError if
      // any source store is still rehydrating (cold start race); handled below.
      const context = buildAthleteContext();
      const fullPrompt =
        `${context}\n\n# CONVERSATION\n\n` +
        `${conversationPrompt}${conversationPrompt ? '\n\n' : ''}Athlete: ${content}\n\nCoach:`;
      // Non-streaming call. We tried generateContentStream previously but
      // RN's Android fetch implementation can't deliver a streamed body
      // (the SDK throws "Response body is empty" on cold-start Android
      // requests). The non-stream path is reliable cross-platform; the
      // chat UI keeps its "Thinking…" affordance until the full reply
      // lands. The pending caret in the body shows it's still working.
      const reply = await generate(fullPrompt, {
        systemInstruction: COACH_SYSTEM_PROMPT,
      });
      appendToModelMessage(thread.id, modelMsgId, reply);
      finishModelMessage(thread.id, modelMsgId);
      haptic.success();
    } catch (err) {
      let message = 'Coach call failed. Try again.';
      if (err instanceof ContextNotReadyError) {
        message = 'Anvil is still loading your profile. Try again in a moment.';
      } else if (err instanceof MissingGeminiKeyError) {
        message = 'Configure your Gemini key in Coach → Gemini key.';
      } else if (err instanceof GeminiEmptyResponseError) {
        message = err.finishReason
          ? `Coach declined to answer (${err.finishReason}). Try rephrasing.`
          : 'Coach declined to answer. Try rephrasing.';
      } else if (err instanceof GeminiTimeoutError) {
        message = 'Coach took too long to respond. Check your connection and try again.';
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
          <CloseButton hapticOnPress={null} />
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
          <CloseButton />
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
                  // Honest labels: nothing has streamed yet → "Thinking…",
                  // bytes are arriving → "Replying…". The previous label
                  // ("Streaming…") implied a continuous trickle even when
                  // the message was about to land in a single render.
                  <Badge className="ml-2">{m.content ? 'Replying…' : 'Thinking…'}</Badge>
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
                // Announce model replies to screen readers as they land
                // (polite — doesn't interrupt the user). User-typed messages
                // don't need announcement; errors get their own alert role.
                accessibilityLiveRegion={
                  m.role === 'model' && (m.pending || !m.error) ? 'polite' : 'none'
                }
                accessibilityRole={m.error ? 'alert' : undefined}
              >
                {m.error ? (
                  <Body>{m.error}</Body>
                ) : m.role === 'model' ? (
                  // Render Coach replies as markdown — bold, lists, code, etc.
                  // Gemini emits markdown by default; before this, raw chars
                  // (asterisks, hashes, backticks) leaked into the bubble.
                  // Pending bubbles with no content yet show the caret only.
                  m.content || m.pending ? (
                    <View>
                      {m.content ? <Markdown>{m.content}</Markdown> : null}
                      {m.pending ? (
                        <Body className="mt-1 text-muted-fg dark:text-d-muted-fg">▌</Body>
                      ) : null}
                    </View>
                  ) : null
                ) : (
                  // User messages stay plain text — no surprise markdown handling
                  // on text the user typed themselves.
                  <Body>{m.content ?? ''}</Body>
                )}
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
