import { type ZodTypeAny } from 'zod';
import {
  generateOnboarding,
  GeminiEmptyResponseError,
  GeminiTimeoutError,
  OnboardingKeyUnavailableError,
} from '@/lib/gemini';
import { COACH_SYSTEM_PROMPT } from '@/lib/prompts/coach';
import { useOnboardingUsage } from '@/lib/store/onboardingUsage';
import type { AgentError } from '@/lib/agent/types';

/**
 * Onboarding-only agent runner.
 *
 * Mirrors `lib/agent/runner.ts` but routes through the built-in onboarding
 * Gemini key instead of the user-provided one. Tracks per-device call
 * count via `useOnboardingUsage` so the shared key can't be abused.
 *
 * Used ONLY by the onboarding agent. Every other agent must continue using
 * `runAgent` (user key) so the shared quota stays for actual onboardings.
 */

export type RunOnboardingResult<T> =
  | { ok: true; value: T; rawJson: string }
  | { ok: false; error: AgentError; rawJson?: string };

export type RunOnboardingParams = {
  prompt: string;
  responseSchema: unknown;
  zodSchema: ZodTypeAny;
};

export async function runOnboardingAgent<T>(
  params: RunOnboardingParams,
): Promise<RunOnboardingResult<T>> {
  const usage = useOnboardingUsage.getState();
  if (!usage.canRun()) {
    return {
      ok: false,
      error: {
        kind: 'rate-limit',
        details:
          'Onboarding AI cap reached on this device. You can still set up manually, or add your own Gemini key in Settings.',
      },
    };
  }

  const fullPrompt = `${COACH_SYSTEM_PROMPT}

# TASK

${params.prompt}

Respond with ONLY valid JSON matching the response schema. No markdown fences. No commentary outside JSON.`;

  let raw: string;
  try {
    raw = await generateOnboarding(fullPrompt);
  } catch (e) {
    if (e instanceof OnboardingKeyUnavailableError) {
      return { ok: false, error: { kind: 'missing-key' } };
    }
    if (e instanceof GeminiEmptyResponseError) {
      return { ok: false, error: { kind: 'safety-block', details: e.finishReason } };
    }
    if (e instanceof GeminiTimeoutError) {
      return { ok: false, error: { kind: 'timeout', details: e.message } };
    }
    if (e instanceof Error) {
      if (/quota|rate|429/i.test(e.message)) {
        return { ok: false, error: { kind: 'rate-limit' } };
      }
      return { ok: false, error: { kind: 'network', details: e.message } };
    }
    return { ok: false, error: { kind: 'unknown', details: 'Onboarding AI call failed.' } };
  }

  // Record usage once the call succeeded (network-wise).
  usage.recordRun();

  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return {
      ok: false,
      error: { kind: 'validation', details: 'Onboarding AI returned non-JSON output.' },
      rawJson: cleaned,
    };
  }

  const result = params.zodSchema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      error: {
        kind: 'validation',
        details: result.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; '),
      },
      rawJson: cleaned,
    };
  }

  return { ok: true, value: result.data as T, rawJson: cleaned };
}
