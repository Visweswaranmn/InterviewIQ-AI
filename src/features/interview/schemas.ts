import { z } from 'zod';

export const interviewConfigSchema = z.object({
  role: z.string().min(2, 'Enter a target role').max(120, 'Role is too long'),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']),
  focus: z
    .array(z.enum(['behavioral', 'technical', 'situational', 'coding', 'leadership']))
    .min(1, 'Pick at least one focus area'),
  questionCount: z.number().int().min(3).max(10),
});

export type InterviewConfigValues = z.infer<typeof interviewConfigSchema>;
