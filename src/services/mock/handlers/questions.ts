import { http, HttpResponse, delay } from 'msw';
import type {
  QuestionCategory,
  QuestionConfig,
  QuestionSet,
} from '@/types/question';
import { env } from '@/lib/env';
import { clamp, createId } from '@/lib/utils';
import { AiGenerationError } from '@/services/ai';
import { runQuestionGeneration } from '../questions';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

const VALID_CATEGORIES: QuestionCategory[] = [
  'behavioral', 'technical', 'situational', 'coding', 'leadership',
];

/** Coerce an untrusted request body into a safe, well-formed config. */
function normalizeConfig(body: Partial<QuestionConfig>): QuestionConfig {
  const categories = (body.categories ?? []).filter((c) =>
    VALID_CATEGORIES.includes(c),
  );
  return {
    role: typeof body.role === 'string' ? body.role.slice(0, 120) : '',
    experienceLevel: body.experienceLevel ?? 'mid',
    skills: Array.isArray(body.skills)
      ? body.skills.filter((s) => typeof s === 'string').slice(0, 20)
      : [],
    companyType: body.companyType ?? 'any',
    difficulty: body.difficulty ?? 'medium',
    categories: categories.length > 0 ? categories : ['behavioral'],
    count: clamp(Math.round(Number(body.count) || 5), 1, 20),
  };
}

export const questionHandlers = [
  http.post(url('/questions/generate'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const config = normalizeConfig(
      (await request.json().catch(() => ({}))) as Partial<QuestionConfig>,
    );
    await delay(env.VITE_API_LATENCY_MS);

    try {
      // A fresh seed each call so "regenerate" yields new questions.
      const seed = Math.floor(Math.random() * 2 ** 31);
      const { content, generatedBy } = await runQuestionGeneration(config, seed);
      const set: QuestionSet = {
        ...content,
        id: createId('qset'),
        createdAt: new Date().toISOString(),
        generatedBy,
        config,
      };
      return HttpResponse.json(set, { status: 201 });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),
];
