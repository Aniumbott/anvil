/**
 * Shared types for the agent layer.
 *
 * Anvil's agent layer is thin: each agent is a single Gemini call with
 * structured output (responseSchema) and Zod validation on return. We don't
 * use function-calling for v1 — the user-facing actions are explicit, not
 * tool-orchestrated, so structured output is the simpler path.
 */

export type AgentStatus = 'idle' | 'generating' | 'parsing' | 'success' | 'error';

export type AgentError =
  | { kind: 'missing-key' }
  | { kind: 'rate-limit'; details?: string }
  | { kind: 'validation'; details: string }
  | { kind: 'network'; details: string }
  | { kind: 'safety-block'; details?: string }
  | { kind: 'unknown'; details: string };

export function errorToMessage(e: AgentError): string {
  switch (e.kind) {
    case 'missing-key':
      return 'Add your Gemini key in Coach → Gemini key first.';
    case 'rate-limit':
      return e.details ?? 'Gemini is rate-limited. Wait a minute and try again.';
    case 'validation':
      return `Coach returned an unexpected response. ${e.details}`;
    case 'network':
      return `Network error: ${e.details}`;
    case 'safety-block':
      return e.details
        ? `Gemini declined to answer (${e.details}). Try rephrasing.`
        : 'Gemini declined to answer this request. Try rephrasing.';
    case 'unknown':
      return e.details;
  }
}
