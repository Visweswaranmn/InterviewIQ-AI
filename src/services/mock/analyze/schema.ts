import { z } from 'zod';
import type { AnalysisContent } from '@/types/analysis';

const score = z.number().min(0).max(100);

/**
 * Schema for the AI-generated analysis. Both the live model output and the
 * deterministic mock are validated against this, guaranteeing the UI always
 * receives the same well-formed shape. `satisfies` keeps it in lockstep with the
 * `AnalysisContent` type.
 */
export const analysisContentSchema = z.object({
  overallScore: score,
  summary: z.string(),
  atsCompatibility: z.object({
    score,
    notes: z.string(),
  }),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  keywords: z.object({
    present: z.array(z.string()),
    missing: z.array(z.string()),
  }),
  grammarIssues: z.array(
    z.object({ text: z.string(), suggestion: z.string() }),
  ),
  formattingSuggestions: z.array(z.string()),
  recommendations: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
    }),
  ),
  extractedInfo: z.object({
    name: z.string().optional(),
    title: z.string().optional(),
    yearsExperience: z.number().optional(),
    skills: z.array(z.string()),
    education: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    links: z.array(z.string()),
  }),
}) satisfies z.ZodType<AnalysisContent>;
