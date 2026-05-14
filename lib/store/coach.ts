import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Coach (AI chat) store.
 *
 * Holds threads + messages locally. Streaming happens in the chat screen;
 * we append deltas to the last message via appendToModelMessage.
 */

export type CoachMessage = {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: number;
  /** True while a streaming response is in progress. */
  pending?: boolean;
  /** Set if streaming failed (rate limit, network, invalid key, etc.). */
  error?: string;
};

export type CoachTopic = 'general' | 'program' | 'exercise' | 'recovery' | 'recap';

export type CoachThread = {
  id: string;
  title: string;
  topic: CoachTopic;
  messages: CoachMessage[];
  createdAt: number;
  updatedAt: number;
};

export type CoachState = {
  threads: CoachThread[];

  createThread: (title?: string, topic?: CoachTopic) => string;
  getThread: (id: string) => CoachThread | undefined;
  deleteThread: (id: string) => void;

  addUserMessage: (threadId: string, content: string) => string;
  addModelMessage: (threadId: string, pending?: boolean) => string;
  appendToModelMessage: (threadId: string, messageId: string, delta: string) => void;
  finishModelMessage: (threadId: string, messageId: string) => void;
  errorModelMessage: (threadId: string, messageId: string, error: string) => void;
  setThreadTitle: (threadId: string, title: string) => void;
};

export const useCoach = create<CoachState>()(
  persist(
    (set, get) => ({
      threads: [],

      createThread: (title, topic) => {
        const now = Date.now();
        const id = `thread-${now}`;
        const thread: CoachThread = {
          id,
          title: title ?? 'New conversation',
          topic: topic ?? 'general',
          messages: [],
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ threads: [thread, ...s.threads] }));
        return id;
      },

      getThread: (id) => get().threads.find((t) => t.id === id),

      deleteThread: (id) =>
        set((s) => ({ threads: s.threads.filter((t) => t.id !== id) })),

      addUserMessage: (threadId, content) => {
        const id = `msg-${Date.now()}`;
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    { id, role: 'user' as const, content, createdAt: Date.now() },
                  ],
                  updatedAt: Date.now(),
                }
              : t,
          ),
        }));
        return id;
      },

      addModelMessage: (threadId, pending) => {
        const id = `msg-${Date.now()}-m`;
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    {
                      id,
                      role: 'model' as const,
                      content: '',
                      createdAt: Date.now(),
                      pending,
                    },
                  ],
                  updatedAt: Date.now(),
                }
              : t,
          ),
        }));
        return id;
      },

      appendToModelMessage: (threadId, messageId, delta) => {
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id !== threadId
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === messageId
                      ? { ...m, content: m.content + delta }
                      : m,
                  ),
                  updatedAt: Date.now(),
                },
          ),
        }));
      },

      finishModelMessage: (threadId, messageId) => {
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id !== threadId
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === messageId ? { ...m, pending: false } : m,
                  ),
                  updatedAt: Date.now(),
                },
          ),
        }));
      },

      errorModelMessage: (threadId, messageId, error) => {
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id !== threadId
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === messageId ? { ...m, pending: false, error } : m,
                  ),
                  updatedAt: Date.now(),
                },
          ),
        }));
      },

      setThreadTitle: (threadId, title) => {
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id === threadId ? { ...t, title, updatedAt: Date.now() } : t,
          ),
        }));
      },
    }),
    {
      name: 'anvil.coach',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const COACH_SYSTEM_PROMPT = `You are Anvil's training assistant. Help the athlete with programming questions, exercise selection, and form cues based on standard strength-training literature (Westside, Conjugate, Renaissance Periodization, Wendler 5/3/1, r/Fitness wiki).

Rules:
- Never give medical advice. For pain or injury, recommend seeing a physiotherapist or doctor.
- Don't recommend supplements with specific doses.
- Keep answers under 200 words unless asked for depth.
- Be direct, no padding.
- When asked about an exercise, describe form cues, common mistakes, and 1-2 useful variations.`;
