import { z } from 'zod';

export const questionConfigSchema = z.object({
  role: z
    .string()
    .min(2, 'Enter a target role')
    .max(120, 'Role is too long'),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']),
  companyType: z.enum(['any', 'startup', 'enterprise', 'bigtech', 'agency']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  categories: z
    .array(z.enum(['behavioral', 'technical', 'situational', 'coding', 'leadership']))
    .min(1, 'Pick at least one category'),
  skills: z.array(z.string()).max(20),
  count: z.number().int().min(1).max(20),
});

export type QuestionConfigValues = z.infer<typeof questionConfigSchema>;
