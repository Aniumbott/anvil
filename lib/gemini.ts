/**
 * Gemini AI client wrapper.
 *
 * Anvil calls Gemini directly from the client (no Cloud Functions, free tier).
 * The user's AI Studio key is stored in SecureStore (mobile) / localStorage (web)
 * and pulled here on demand. NEVER hard-code a key.
 *
 * SDK: @google/genai (v1.x, the renamed successor to @google/generative-ai)
 * Default model: gemini-2.5-flash-lite (cheapest, generous free quota)
 */

import { GoogleGenAI } from '@google/genai';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type GeminiModel = 'gemini-2.5-flash-lite' | 'gemini-2.5-flash';

const KEY_STORAGE_KEY = 'anvil.gemini.key';
const MODEL_STORAGE_KEY = 'anvil.gemini.model';

let cachedClient: GoogleGenAI | null = null;
let cachedKey: string | null = null;

export class MissingGeminiKeyError extends Error {
  constructor() {
    super('Gemini API key not set. Add it in You → Integrations → AI.');
    this.name = 'MissingGeminiKeyError';
  }
}

/**
 * Thrown when Gemini returns an empty or whitespace-only `text` field.
 *
 * Empty responses usually mean either a safety filter blocked the output,
 * the model produced an unparseable finish reason, or the request was
 * rejected upstream. Surfacing this distinctly lets callers show a clear
 * "AI declined to answer" message instead of a misleading "non-JSON" error.
 */
export class GeminiEmptyResponseError extends Error {
  finishReason?: string;
  constructor(finishReason?: string) {
    super(
      `Gemini returned no content${finishReason ? ` (finish reason: ${finishReason})` : ''}.`,
    );
    this.name = 'GeminiEmptyResponseError';
    this.finishReason = finishReason;
  }
}

/**
 * Thrown when a Gemini call doesn't return within GEMINI_TIMEOUT_MS.
 *
 * The orphaned underlying request may still complete in the background and
 * consume quota; we accept that tradeoff to keep the UI from hanging
 * indefinitely on stalled networks.
 */
export class GeminiTimeoutError extends Error {
  constructor(ms: number) {
    super(`Gemini call timed out after ${Math.round(ms / 1000)}s.`);
    this.name = 'GeminiTimeoutError';
  }
}

/** 30 s is generous for `gemini-2.5-flash-lite` even on poor mobile networks. */
const GEMINI_TIMEOUT_MS = 30_000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new GeminiTimeoutError(ms)), ms);
  });
  return Promise.race([p, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  }) as Promise<T>;
}

function extractFinishReason(response: { candidates?: Array<{ finishReason?: unknown }> } | undefined): string | undefined {
  const r = response?.candidates?.[0]?.finishReason;
  return typeof r === 'string' ? r : undefined;
}

export async function readKey(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(KEY_STORAGE_KEY) : null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(KEY_STORAGE_KEY);
}

export async function writeKey(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      localStorage.setItem(KEY_STORAGE_KEY, key);
    } catch {
      // ignore — quota / disabled storage
    }
  } else {
    await SecureStore.setItemAsync(KEY_STORAGE_KEY, key);
  }
  cachedKey = key;
  cachedClient = null;
}

export async function clearKey(): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      localStorage.removeItem(KEY_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  } else {
    await SecureStore.deleteItemAsync(KEY_STORAGE_KEY);
  }
  cachedKey = null;
  cachedClient = null;
}

export async function getPreferredModel(): Promise<GeminiModel> {
  if (Platform.OS === 'web') {
    try {
      const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(MODEL_STORAGE_KEY) : null;
      if (stored === 'gemini-2.5-flash') return stored;
    } catch {
      /* fall through */
    }
  } else {
    const stored = await SecureStore.getItemAsync(MODEL_STORAGE_KEY);
    if (stored === 'gemini-2.5-flash') return stored;
  }
  return 'gemini-2.5-flash-lite';
}

export async function setPreferredModel(model: GeminiModel): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      localStorage.setItem(MODEL_STORAGE_KEY, model);
    } catch {
      /* ignore */
    }
  } else {
    await SecureStore.setItemAsync(MODEL_STORAGE_KEY, model);
  }
}

async function getClient(): Promise<GoogleGenAI> {
  if (cachedClient && cachedKey) return cachedClient;
  const key = await readKey();
  if (!key) throw new MissingGeminiKeyError();
  cachedKey = key;
  cachedClient = new GoogleGenAI({ apiKey: key });
  return cachedClient;
}

/**
 * One-shot generation. Suitable for program personalization or recap narratives.
 */
export type GenerateOptions = {
  modelOverride?: GeminiModel;
  /** Passed to the Gemini SDK as `config.systemInstruction`. Use for the
   *  Coach system prompt so it cache-hits across calls (cheaper + the model
   *  treats it as durable context rather than user message). */
  systemInstruction?: string;
};

export async function generate(
  prompt: string,
  options?: GenerateOptions,
): Promise<string> {
  const ai = await getClient();
  const model = options?.modelOverride ?? (await getPreferredModel());
  const response = await withTimeout(
    ai.models.generateContent({
      model,
      contents: prompt,
      config: options?.systemInstruction
        ? { systemInstruction: options.systemInstruction }
        : undefined,
    }),
    GEMINI_TIMEOUT_MS,
  );
  const text = response.text ?? '';
  if (!text.trim()) {
    throw new GeminiEmptyResponseError(extractFinishReason(response));
  }
  return text;
}

/**
 * Stream content for chat UI.
 *
 * If a systemInstruction is provided, it's passed as the model's
 * systemInstruction; otherwise the prompt is sent as the only message.
 */
export async function* generateStream(
  prompt: string,
  options?: { modelOverride?: GeminiModel; systemInstruction?: string },
): AsyncGenerator<string> {
  const ai = await getClient();
  const model = options?.modelOverride ?? (await getPreferredModel());
  const stream = await ai.models.generateContentStream({
    model,
    contents: prompt,
    config: options?.systemInstruction
      ? { systemInstruction: options.systemInstruction }
      : undefined,
  });
  for await (const chunk of stream) {
    if (chunk.text) yield chunk.text;
  }
}

/**
 * Validate a key by issuing a tiny call. Returns true if it works.
 */
export async function validateKey(candidateKey: string): Promise<boolean> {
  try {
    const tmp = new GoogleGenAI({ apiKey: candidateKey });
    const r = await tmp.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: 'Reply with the single word: OK',
    });
    return /OK/i.test(r.text ?? '');
  } catch {
    return false;
  }
}

export const hasGeminiKey = async (): Promise<boolean> => Boolean(await readKey());

// ─── Onboarding key (built-in, restricted use) ────────────────────────

/**
 * A separate Gemini key bundled with the app, used ONLY for the onboarding
 * agent so new users get a smooth first-run experience without having to
 * supply their own key.
 *
 * - Pulled from EXPO_PUBLIC_ANVIL_ONBOARDING_KEY at build time.
 * - Restrict the key in Google AI Studio to your app package + web origin,
 *   and to Gemini Flash models only.
 * - Wrapped with a per-device call cap (see `lib/store/onboardingUsage.ts`)
 *   so a malicious user can't drain the quota.
 */
const ONBOARDING_API_KEY = process.env.EXPO_PUBLIC_ANVIL_ONBOARDING_KEY;

let cachedOnboardingClient: GoogleGenAI | null = null;

export class OnboardingKeyUnavailableError extends Error {
  constructor() {
    super('Onboarding AI is currently unavailable. You can finish setup manually.');
    this.name = 'OnboardingKeyUnavailableError';
  }
}

export function hasOnboardingKey(): boolean {
  return Boolean(ONBOARDING_API_KEY);
}

function getOnboardingClient(): GoogleGenAI {
  if (!ONBOARDING_API_KEY) throw new OnboardingKeyUnavailableError();
  if (cachedOnboardingClient) return cachedOnboardingClient;
  cachedOnboardingClient = new GoogleGenAI({ apiKey: ONBOARDING_API_KEY });
  return cachedOnboardingClient;
}

/**
 * One-shot generation using the onboarding key. Forces Flash (cheapest free)
 * regardless of preference.
 */
export async function generateOnboarding(prompt: string): Promise<string> {
  const ai = getOnboardingClient();
  const response = await withTimeout(
    ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    }),
    GEMINI_TIMEOUT_MS,
  );
  const text = response.text ?? '';
  if (!text.trim()) {
    throw new GeminiEmptyResponseError(extractFinishReason(response));
  }
  return text;
}
