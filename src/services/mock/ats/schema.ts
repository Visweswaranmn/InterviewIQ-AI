import { z } from 'zod';
import type { AtsContent } from '@/types/ats';

const score = z.number().min(0).max(100);

const dimension = z.object({
  score,
  detail: z.string(),
  matched: z.array(z.string()).optional(),
  missing: z.array(z.string()).optional(),
});

/** Validates both live-model and heuristic ATS output. */
export const atsContentSchema = z.object({
  overallScore: score,
  summary: z.string(),
  jobTitle: z.string().optional(),
  dimensions: z.object({
    keywordMatch: dimension,
    skillsMatch: dimension,
    experienceMatch: dimension,
    formatting: dimension,
    education: dimension,
  }),
  checklist: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
      done: z.boolean(),
    }),
  ),
}) satisfies z.ZodType<AtsContent>;
