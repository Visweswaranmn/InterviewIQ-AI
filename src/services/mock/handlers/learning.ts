import { http, HttpResponse, delay } from 'msw';
import type { LearningPlan, LearningPlanConfig } from '@/types/learning';
import { FEEDBACK_DIMENSION_META } from '@/types/feedback';
import { env } from '@/lib/env';
import { clamp, createId } from '@/lib/utils';
import { AiGenerationError } from '@/services/ai';
import { runLearningPlan } from '../learning';
import {
  learningDb,
  toPublicPlan,
  type StoredLearningPlan,
} from '../learning-db';
import { interviewDb } from '../interview-db';
import { feedbackDb } from '../feedback-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

const LABELS = Object.fromEntries(
  FEEDBACK_DIMENSION_META.map((d) => [d.key, d.label]),
);

// Coerce an untrusted request body into a config we can trust.
function normalizeConfig(body: Partial<LearningPlanConfig>): LearningPlanConfig {
  return {
    role: typeof body.role === 'string' ? body.role.slice(0, 120) : '',
    experienceLevel: body.experienceLevel ?? 'mid',
    focusAreas: Array.isArray(body.focusAreas)
      ? body.focusAreas.filter((s) => typeof s === 'string').slice(0, 12)
      : [],
    durationWeeks: clamp(Math.round(Number(body.durationWeeks) || 2), 1, 4),
  };
}

// Pull weak areas out of the user's latest interview feedback, if there is any.
async function weakAreasFromFeedback(userId: string): Promise<string[]> {
  const sessions = await interviewDb.listByUser(userId);
  for (const session of sessions) {
    const feedback = await feedbackDb.getBySession(session.id);
    if (feedback) {
      return Object.entries(feedback.dimensions)
        .sort((a, b) => a[1].score - b[1].score)
        .slice(0, 3)
        .map(([key]) => LABELS[key] ?? key);
    }
  }
  return [];
}

export const learningHandlers = [
  http.get(url('/learning-plan'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const plan = await learningDb.getByUser(userId);
    if (!plan) {
      return errorResponse(404, 'not_found', 'No learning plan yet.');
    }
    return HttpResponse.json(toPublicPlan(plan));
  }),

  http.post(url('/learning-plan'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const config = normalizeConfig(
      (await request.json().catch(() => ({}))) as Partial<LearningPlanConfig>,
    );
    // Personalize: fold in weak areas from the latest interview feedback.
    const derived = await weakAreasFromFeedback(userId);
    const focusAreas = Array.from(
      new Set([...config.focusAreas, ...derived]),
    ).slice(0, 12);
    const effectiveConfig: LearningPlanConfig = { ...config, focusAreas };

    await delay(env.VITE_API_LATENCY_MS);

    try {
      const seed = Math.floor(Math.random() * 2 ** 31);
      const { content, generatedBy } = await runLearningPlan(effectiveConfig, seed);
      const plan: StoredLearningPlan = {
        ...content,
        id: createId('plan'),
        userId,
        createdAt: new Date().toISOString(),
        generatedBy,
        config: effectiveConfig,
      };
      await learningDb.save(plan);
      return HttpResponse.json<LearningPlan>(toPublicPlan(plan), { status: 201 });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),

  http.patch(url('/learning-plan/tasks/:taskId'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const { done } = (await request.json()) as { done: boolean };
    const taskId = params.taskId;
    if (typeof taskId !== 'string') {
      return errorResponse(400, 'bad_request', 'Invalid task id.');
    }
    const updated = await learningDb.toggleTask(userId, taskId, done);
    if (!updated) {
      return errorResponse(404, 'not_found', 'No learning plan to update.');
    }
    return HttpResponse.json(toPublicPlan(updated));
  }),
];
