import { z } from 'zod';

// Env config, validated at startup. Vite only exposes VITE_-prefixed vars, so
// that's where everything browser-side lives. Parsing it here means a broken
// .env blows up loudly on boot instead of surfacing as a mystery `undefined`
// somewhere deep in a feature later.
const envSchema = z.object({
  VITE_AI_PROVIDER: z.enum(['gemini', 'openai', 'mock']).default('gemini'),
  VITE_GEMINI_API_KEY: z.string().optional(),
  VITE_GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  VITE_OPENAI_API_KEY: z.string().optional(),
  VITE_OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  VITE_API_LATENCY_MS: z.coerce.number().int().min(0).default(600),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  // Surface a readable message during development instead of a cryptic crash.
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration. Check your .env file.');
}

export const env = parsed.data;

// Does the chosen AI provider actually have a key? If not, the AI layer quietly
// falls back to the deterministic mock, so the app works fine with no key at all.
export const hasLiveAiCredentials =
  (env.VITE_AI_PROVIDER === 'gemini' && Boolean(env.VITE_GEMINI_API_KEY)) ||
  (env.VITE_AI_PROVIDER === 'openai' && Boolean(env.VITE_OPENAI_API_KEY));
