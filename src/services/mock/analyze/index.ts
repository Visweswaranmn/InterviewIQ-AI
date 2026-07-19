import type { AnalysisContent } from '@/types/analysis';
import type { AiProviderId } from '@/services/ai';
import { getAiClient } from '@/services/ai';
import { analysisContentSchema } from './schema';
import { analyzeResumeHeuristic } from './heuristic';
import { ANALYSIS_SYSTEM, buildAnalysisPrompt } from './prompt';

export interface AnalysisResult {
  content: AnalysisContent;
  generatedBy: AiProviderId;
}

/**
 * Run a resume analysis through the active AI client. Live providers use the
 * prompt + schema; the mock provider runs the deterministic heuristic. Either
 * way the caller gets validated {@link AnalysisContent}.
 */
export async function runResumeAnalysis(text: string): Promise<AnalysisResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: ANALYSIS_SYSTEM,
    prompt: buildAnalysisPrompt(text),
    schema: analysisContentSchema,
    mock: () => analyzeResumeHeuristic(text),
    temperature: 0.3,
  });
  return { content, generatedBy: ai.id };
}
