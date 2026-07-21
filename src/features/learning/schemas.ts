import { z } from 'zod';

export const learningPlanConfigSchema = z.object({
  role: z.string().min(2, 'Enter a target role').max(120, 'Role is too long'),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']),
  focusAreas: z.array(z.string()).max(12),
  durationWeeks: z.number().int().min(1).max(4),
});

export type LearningPlanConfigValues = z.infer<typeof learningPlanConfigSchema>;
