import { type ZodTypeAny } from 'zod';
import {
  generate,
  GeminiEmptyResponseError,
  GeminiTimeoutError,
  MissingGeminiKeyError,
} from '@/lib/gemini';
import { COACH_SYSTEM_PROMPT } from '@/lib/prompts/coach';
import { buildAthleteContext, ContextNotReadyError } from '@/lib/agent/context';
import type { AgentError } from '@/lib/agent/types';

/**
 * One-shot structured-output agent run.
 *
 * - Wraps the user-supplied prompt with the Coach system prompt + athlete
 *   context (so safety rails + grounding apply to every agent call, not
 *   just the chat).
 * - Asks Gemini for application/json output matching a JSON schema.
 * - Validates the response with a Zod schema and returns either the parsed
 *   value or a typed AgentError.
 *
 * Why structured output and not function calling: Anvil's agent flows are
 * explicit ("design me a program", "swap this exercise"). The model
 * doesn't need to decide which action to take — only how to fill it in.
 * Structured output is simpler, cheaper on tokens, and easier to validate.
 */

export type RunAgentResult<T> =
  | { ok: true; value: T; rawJson: string }
  | { ok: false; error: AgentError; rawJson?: string };

export type RunAgentParams = {
  /** A clear, instruction-style prompt for the agent. */
  prompt: string;
  /** The JSON schema Gemini should emit (mirrors the zod schema). */
  responseSchema: unknown;
  /** The matching zod schema for runtime validation. */
  zodSchema: ZodTypeAny;
  /** When true, prepend the athlete context block. Default true. */
  includeAthleteContext?: boolean;
};

export async function runAgent<T>(params: RunAgentParams): Promise<RunAgentResult<T>> {
  const includeContext = params.includeAthleteContext ?? true;

  let fullPrompt: string;
  try {
    fullPrompt = includeContext
      ? `${buildAthleteContext()}\n\n# TASK\n\n${params.prompt}\n\nRespond with ONLY valid JSON matching the response schema. No markdown fences. No commentary outside JSON.`
      : `${params.prompt}\n\nRespond with ONLY valid JSON matching the response schema. No markdown fences. No commentary outside JSON.`;
  } catch (e) {
    if (e instanceof ContextNotReadyError) {
      return { ok: false, error: { kind: 'not-ready', details: e.message } };
    }
    throw e;
  }

  let raw: string;
  try {
    // Pass the system prompt and a structured-output config through the
    // existing wrapper. The wrapper doesn't accept structured-config yet, so
    // for now we rely on the prompt + system instruction to coerce JSON.
    // Gemini-2.5-flash with explicit "ONLY JSON" tends to comply reliably;
    // we still strip code fences defensively below.
    raw = await generate(`${COACH_SYSTEM_PROMPT}\n\n${fullPrompt}`);
  } catch (e) {
    if (e instanceof MissingGeminiKeyError) {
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
    return { ok: false, error: { kind: 'unknown', details: 'Coach call failed.' } };
  }

  // Strip code fences if the model adds them despite the instruction.
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    return {
      ok: false,
      error: { kind: 'validation', details: 'Coach returned non-JSON output.' },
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
