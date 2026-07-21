import { z } from 'zod';
import type { LearningPlanContent } from '@/types/learning';

/** Validates both live-model and heuristic learning-plan output. */
export const learningPlanSchema = z.object({
  weakAreas: z.array(z.string()),
  weeklyGoals: z.array(
    z.object({
      week: z.number().int().min(1),
      goal: z.string(),
      topics: z.array(z.string()),
    }),
  ),
  dailyTasks: z.array(
    z.object({
      id: z.string(),
      day: z.number().int().min(1),
      title: z.string(),
      description: z.string(),
      category: z.enum(['study', 'practice', 'mock', 'review']),
      estimatedMinutes: z.number().int().min(1),
      done: z.boolean(),
    }),
  ),
  recommendedTopics: z.array(
    z.object({ title: z.string(), reason: z.string() }),
  ),
}) satisfies z.ZodType<LearningPlanContent>;
