import { env } from '@/lib/env';
import type { AiClient, GenerateJsonOptions } from './types';

// Thrown when the live model call fails or hands back output we can't parse.
export class AiGenerationError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'AiGenerationError';
  }
}

// Models love wrapping JSON in ```json fences — peel those off.
function unwrapJson(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return fenced ? fenced[1]!.trim() : trimmed;
}

// Live Gemini client. The SDK is imported lazily, so it stays out of the bundle
// unless there's a key AND someone actually asks for a generation. Asks for JSON
// back, then validates it against the caller's schema.
export function createGeminiClient(apiKey: string): AiClient {
  return {
    id: 'gemini',
    isLive: true,
    async generateJson<T>({
      system,
      prompt,
      schema,
      temperature = 0.4,
    }: GenerateJsonOptions<T>): Promise<T> {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      let text: string;
      try {
        const response = await ai.models.generateContent({
          model: env.VITE_GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction: system,
            responseMimeType: 'application/json',
            temperature,
          },
        });
        text = response.text ?? '';
      } catch (error) {
        throw new AiGenerationError('The AI service could not be reached.', {
          cause: error,
        });
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(unwrapJson(text));
      } catch (error) {
        throw new AiGenerationError('The AI returned malformed output.', {
          cause: error,
        });
      }

      const result = schema.safeParse(parsed);
      if (!result.success) {
        throw new AiGenerationError(
          'The AI response did not match the expected shape.',
          { cause: result.error },
        );
      }
      return result.data;
    },
  };
}
