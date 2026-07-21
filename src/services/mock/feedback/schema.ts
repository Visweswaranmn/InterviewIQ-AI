import { z } from 'zod';
import type { FeedbackContent } from '@/types/feedback';

const score = z.number().min(0).max(100);

const dimension = z.object({
  score,
  assessment: z.string(),
  suggestions: z.array(z.string()),
});

/** Validates both live-model and heuristic feedback output. */
export const feedbackContentSchema = z.object({
  overallScore: score,
  summary: z.string(),
  dimensions: z.object({
    confidence: dimension,
    communication: dimension,
    technicalAccuracy: dimension,
    grammar: dimension,
    clarity: dimension,
    completeness: dimension,
    professionalism: dimension,
  }),
  improvementPlan: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
    }),
  ),
}) satisfies z.ZodType<FeedbackContent>;
