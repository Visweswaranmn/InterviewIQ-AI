import { env } from '@/lib/env';
import type { AiClient } from './types';
import { mockAiClient } from './mock-client';
import { createGeminiClient } from './gemini-client';

export type { AiClient, GenerateJsonOptions, AiProviderId } from './types';
export { AiGenerationError } from './gemini-client';

let client: AiClient | null = null;

/**
 * Resolve the active AI client from configuration. Gemini (or OpenAI, once
 * added) is used when its key is present; otherwise everything falls back to the
 * deterministic mock so the app is fully functional with zero setup.
 */
export function getAiClient(): AiClient {
  if (client) return client;

  if (env.VITE_AI_PROVIDER === 'gemini' && env.VITE_GEMINI_API_KEY) {
    client = createGeminiClient(env.VITE_GEMINI_API_KEY);
  } else {
    // OpenAI can be wired here behind the same interface when needed.
    client = mockAiClient;
  }
  return client;
}
