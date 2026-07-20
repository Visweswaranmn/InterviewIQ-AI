import { z } from 'zod';
import type {
  ChatMessage,
  InterviewConfig,
  InterviewSummaryContent,
} from '@/types/interview';
import type { AiProviderId } from '@/services/ai';
import { clamp } from '@/lib/utils';
import { getAiClient } from '@/services/ai';

export const interviewSummarySchema = z.object({
  overallScore: z.number().min(0).max(100),
  summary: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
}) satisfies z.ZodType<InterviewSummaryContent>;

const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/**
 * Deterministic session summary derived from the candidate's answers: length,
 * specificity (numbers), and completeness relative to the planned questions.
 */
export function interviewSummaryHeuristic(
  config: InterviewConfig,
  messages: ChatMessage[],
): InterviewSummaryContent {
  const answers = messages
    .filter((m) => m.role === 'candidate')
    .map((m) => m.content);

  if (answers.length === 0) {
    return {
      overallScore: 0,
      summary: 'No answers were recorded, so there is nothing to evaluate yet.',
      strengths: [],
      improvements: ['Complete the interview by answering the questions.'],
    };
  }

  const wordCounts = answers.map(wordCount);
  const avgWords = wordCounts.reduce((a, b) => a + b, 0) / answers.length;
  const veryShort = wordCounts.filter((w) => w < 15).length;
  const hasNumbers = answers.some((a) => /\b\d+%?|\$\d/.test(a));
  const completion = answers.length / config.questionCount;

  let score = 55;
  if (avgWords >= 40 && avgWords <= 150) score += 18;
  else if (avgWords >= 25) score += 8;
  if (hasNumbers) score += 8;
  score += clamp(Math.round(completion * 15), 0, 15);
  score -= veryShort * 6;
  if (avgWords < 15) score -= 12;
  const overallScore = Math.round(clamp(score, 0, 100));

  const strengths: string[] = [];
  if (avgWords >= 40) strengths.push('Answers were detailed and well-developed.');
  if (hasNumbers)
    strengths.push('Backed points with concrete numbers and examples.');
  if (completion >= 1)
    strengths.push('Completed the full set of questions.');
  if (strengths.length === 0)
    strengths.push('Engaged with the questions and completed the session.');

  const improvements: string[] = [];
  if (avgWords < 30)
    improvements.push('Expand answers using the STAR method (Situation, Task, Action, Result).');
  if (!hasNumbers)
    improvements.push('Quantify your impact with specific metrics where possible.');
  if (veryShort > 0)
    improvements.push('Avoid one-line answers — give the interviewer enough context.');
  if (improvements.length === 0)
    improvements.push('Keep refining structure and conciseness under time pressure.');

  const summary = `Across ${answers.length} answer${answers.length === 1 ? '' : 's'}, this session scored ${overallScore}/100. ${
    overallScore >= 75
      ? 'Strong, structured responses — keep it up.'
      : overallScore >= 55
        ? 'A solid effort with clear room to sharpen depth and specifics.'
        : 'Focus on giving fuller, more structured answers next time.'
  }`;

  return { overallScore, summary, strengths, improvements };
}

const SUMMARY_SYSTEM = `You are an interview coach evaluating a completed mock interview transcript.
Return ONLY JSON: { "overallScore": number (0-100), "summary": string, "strengths": string[], "improvements": string[] }.
Be specific, encouraging, and base every point on the candidate's actual answers.`;

function buildSummaryPrompt(config: InterviewConfig, messages: ChatMessage[]): string {
  const transcript = messages
    .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n');
  return `Role: ${config.role} (${config.experienceLevel})\n\nTranscript:\n${transcript}\n\nEvaluate the candidate and return the JSON described.`;
}

export interface InterviewSummaryResult {
  content: InterviewSummaryContent;
  generatedBy: AiProviderId;
}

export async function runInterviewSummary(
  config: InterviewConfig,
  messages: ChatMessage[],
): Promise<InterviewSummaryResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: SUMMARY_SYSTEM,
    prompt: buildSummaryPrompt(config, messages),
    schema: interviewSummarySchema,
    mock: () => interviewSummaryHeuristic(config, messages),
    temperature: 0.4,
  });
  return { content, generatedBy: ai.id };
}
