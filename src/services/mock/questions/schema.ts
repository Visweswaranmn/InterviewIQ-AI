import { z } from 'zod';
import type { QuestionSetContent } from '@/types/question';

/** Validates both live-model and heuristic question output. */
export const questionSetSchema = z.object({
  questions: z.array(
    z.object({
      id: z.string(),
      category: z.enum([
        'behavioral',
        'technical',
        'situational',
        'coding',
        'leadership',
      ]),
      difficulty: z.enum(['easy', 'medium', 'hard']),
      question: z.string().min(1),
      hint: z.string(),
    }),
  ),
}) satisfies z.ZodType<QuestionSetContent>;
