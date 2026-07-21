import type { LearningPlanConfig, LearningPlanContent } from '@/types/learning';
import type { AiProviderId } from '@/services/ai';
import { getAiClient } from '@/services/ai';
import { learningPlanSchema } from './schema';
import { generateLearningPlanHeuristic } from './heuristic';

const LEARNING_SYSTEM = `You are a career coach who builds personalized, week-by-week interview-prep study plans.
Return ONLY JSON matching this shape:
{
  "weakAreas": string[],
  "weeklyGoals": [{ "week": number, "goal": string, "topics": string[] }],
  "dailyTasks": [{ "id": string, "day": number, "title": string, "description": string, "category": "study"|"practice"|"mock"|"review", "estimatedMinutes": number, "done": false }],
  "recommendedTopics": [{ "title": string, "reason": string }]
}
Rules: one task per day across the plan's duration; set "done" to false; tailor everything to the role, level, and focus areas; be specific and actionable.`;

function buildLearningPrompt(config: LearningPlanConfig): string {
  return [
    `Build a ${config.durationWeeks}-week interview-prep plan.`,
    `Role: ${config.role || 'Software Engineer'}`,
    `Seniority: ${config.experienceLevel}`,
    `Focus areas / weak spots: ${config.focusAreas.join(', ') || 'general interview readiness'}`,
    'Return the JSON described in your instructions.',
  ].join('\n');
}

export interface LearningPlanResult {
  content: LearningPlanContent;
  generatedBy: AiProviderId;
}

/** Generate a learning plan via the active AI client. */
export async function runLearningPlan(
  config: LearningPlanConfig,
  seed?: number,
): Promise<LearningPlanResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: LEARNING_SYSTEM,
    prompt: buildLearningPrompt(config),
    schema: learningPlanSchema,
    mock: () => generateLearningPlanHeuristic(config, seed),
    temperature: 0.6,
  });
  return { content, generatedBy: ai.id };
}
