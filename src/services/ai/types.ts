import type { ZodType } from 'zod';

export type AiProviderId = 'gemini' | 'openai' | 'mock';

export interface GenerateJsonOptions<T> {
  system: string; // role + output rules for the model
  prompt: string; // the task, usually with the input data inlined
  schema: ZodType<T>; // response is validated against this before returning
  // Deterministic fallback the mock provider runs. Keeping it next to each call
  // site is what lets keyless mode produce sensible, feature-aware output —
  // the provider itself stays ignorant of the task.
  mock: () => T;
  temperature?: number;
}

// Provider-agnostic client. Feature code only ever sees this interface, so
// swapping Gemini ↔ OpenAI ↔ mock is a one-liner in the factory.
export interface AiClient {
  readonly id: AiProviderId;
  readonly isLive: boolean; // real model vs. the deterministic mock
  generateJson<T>(options: GenerateJsonOptions<T>): Promise<T>;
}
