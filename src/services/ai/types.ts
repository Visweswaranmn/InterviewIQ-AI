import type { ZodType } from 'zod';

export type AiProviderId = 'gemini' | 'openai' | 'mock';

export interface GenerateJsonOptions<T> {
  /** High-level instruction describing the model's role and output rules. */
  system: string;
  /** The task-specific prompt (usually includes the input data). */
  prompt: string;
  /** Schema the response is validated against before it's returned. */
  schema: ZodType<T>;
  /**
   * Deterministic fallback used by the mock provider. Colocating it with each
   * call site means keyless mode produces sensible, feature-aware output without
   * the provider needing to know anything about the task.
   */
  mock: () => T;
  temperature?: number;
}

/**
 * Provider-agnostic AI client. Features depend only on this interface, so
 * switching between Gemini, OpenAI, or the mock is a one-line change in the
 * factory — never a change in feature code.
 */
export interface AiClient {
  readonly id: AiProviderId;
  /** Whether this client talks to a real model (vs. the deterministic mock). */
  readonly isLive: boolean;
  generateJson<T>(options: GenerateJsonOptions<T>): Promise<T>;
}
