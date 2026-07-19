import { sleep } from '@/lib/utils';
import { env } from '@/lib/env';
import type { AiClient, GenerateJsonOptions } from './types';

/**
 * The keyless default. Rather than returning canned data, it runs the
 * feature-supplied `mock()` factory — a deterministic, input-aware generator —
 * and validates it against the same schema a live model would satisfy. A small
 * delay mimics network/inference latency so loading states behave realistically.
 */
export const mockAiClient: AiClient = {
  id: 'mock',
  isLive: false,
  async generateJson<T>({ schema, mock }: GenerateJsonOptions<T>): Promise<T> {
    await sleep(Math.max(env.VITE_API_LATENCY_MS, 400));
    return schema.parse(mock());
  },
};
