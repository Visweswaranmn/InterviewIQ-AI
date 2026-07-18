import { z } from 'zod';

/**
 * Runtime-validated environment configuration. Vite only exposes variables
 * prefixed with `VITE_`, so everything the browser needs lives under that
 * namespace. Parsing here means a misconfigured `.env` fails loudly at startup
 * rather than as a confusing `undefined` deep inside a feature.
 */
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

/**
 * Whether the selected AI provider has the credentials it needs. When false,
 * the AI layer transparently falls back to the deterministic mock provider so
 * the app remains fully usable without an API key.
 */
export const hasLiveAiCredentials =
  (env.VITE_AI_PROVIDER === 'gemini' && Boolean(env.VITE_GEMINI_API_KEY)) ||
  (env.VITE_AI_PROVIDER === 'openai' && Boolean(env.VITE_OPENAI_API_KEY));
