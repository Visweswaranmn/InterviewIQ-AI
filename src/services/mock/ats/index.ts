import type { AtsContent } from '@/types/ats';
import type { AiProviderId } from '@/services/ai';
import { getAiClient } from '@/services/ai';
import { atsContentSchema } from './schema';
import { scoreAtsHeuristic } from './heuristic';
import { ATS_SYSTEM, buildAtsPrompt } from './prompt';

export interface AtsResult {
  content: AtsContent;
  generatedBy: AiProviderId;
}

/**
 * Run ATS scoring through the active AI client. Live providers use the prompt +
 * schema; the mock provider runs the deterministic heuristic. Either way the
 * caller receives validated {@link AtsContent}.
 */
export async function runAtsScore(
  text: string,
  jobDescription?: string,
): Promise<AtsResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: ATS_SYSTEM,
    prompt: buildAtsPrompt(text, jobDescription),
    schema: atsContentSchema,
    mock: () => scoreAtsHeuristic(text, jobDescription),
    temperature: 0.2,
  });
  return { content, generatedBy: ai.id };
}
