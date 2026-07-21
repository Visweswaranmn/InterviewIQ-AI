import type { FeedbackContent } from '@/types/feedback';
import type { ChatMessage, InterviewConfig } from '@/types/interview';
import type { AiProviderId } from '@/services/ai';
import { getAiClient } from '@/services/ai';
import { feedbackContentSchema } from './schema';
import { feedbackHeuristic } from './heuristic';

const FEEDBACK_SYSTEM = `You are an expert interview coach giving detailed, structured feedback on a mock interview transcript.
Return ONLY JSON matching this shape:
{
  "overallScore": number (0-100),
  "summary": string (a detailed report paragraph),
  "dimensions": {
    "confidence":        { "score": number, "assessment": string, "suggestions": string[] },
    "communication":     { "score": number, "assessment": string, "suggestions": string[] },
    "technicalAccuracy": { "score": number, "assessment": string, "suggestions": string[] },
    "grammar":           { "score": number, "assessment": string, "suggestions": string[] },
    "clarity":           { "score": number, "assessment": string, "suggestions": string[] },
    "completeness":      { "score": number, "assessment": string, "suggestions": string[] },
    "professionalism":   { "score": number, "assessment": string, "suggestions": string[] }
  },
  "improvementPlan": [{ "title": string, "detail": string, "priority": "high"|"medium"|"low" }]
}
All scores are integers 0-100. Base every point on the candidate's actual answers; be specific and constructive.`;

function buildFeedbackPrompt(config: InterviewConfig, messages: ChatMessage[]): string {
  const transcript = messages
    .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n');
  return `Role: ${config.role} (${config.experienceLevel})\n\nTranscript:\n${transcript}\n\nEvaluate the candidate across the seven dimensions and return the JSON described.`;
}

export interface FeedbackResult {
  content: FeedbackContent;
  generatedBy: AiProviderId;
}

/** Generate detailed interview feedback via the active AI client. */
export async function runInterviewFeedback(
  config: InterviewConfig,
  messages: ChatMessage[],
): Promise<FeedbackResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: FEEDBACK_SYSTEM,
    prompt: buildFeedbackPrompt(config, messages),
    schema: feedbackContentSchema,
    mock: () => feedbackHeuristic(config, messages),
    temperature: 0.4,
  });
  return { content, generatedBy: ai.id };
}
