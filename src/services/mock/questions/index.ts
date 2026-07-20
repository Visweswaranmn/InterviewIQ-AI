import type { QuestionConfig, QuestionSetContent } from '@/types/question';
import type { AiProviderId } from '@/services/ai';
import { getAiClient } from '@/services/ai';
import { questionSetSchema } from './schema';
import { generateQuestionsHeuristic } from './heuristic';
import { QUESTIONS_SYSTEM, buildQuestionsPrompt } from './prompt';

export interface QuestionResult {
  content: QuestionSetContent;
  generatedBy: AiProviderId;
}

/**
 * Generate interview questions via the active AI client. Live providers use the
 * prompt + schema; the mock runs the seeded heuristic (a fresh `seed` each call
 * so regeneration returns different questions).
 */
export async function runQuestionGeneration(
  config: QuestionConfig,
  seed?: number,
): Promise<QuestionResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: QUESTIONS_SYSTEM,
    prompt: buildQuestionsPrompt(config),
    schema: questionSetSchema,
    mock: () => generateQuestionsHeuristic(config, seed),
    temperature: 0.8,
  });
  return { content, generatedBy: ai.id };
}
