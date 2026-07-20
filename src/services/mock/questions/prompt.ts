import type { QuestionConfig } from '@/types/question';

/** System instruction for live-model question generation. */
export const QUESTIONS_SYSTEM = `You are an experienced technical interviewer who writes realistic, role-specific interview questions.
Return ONLY a JSON object — no prose, no Markdown fences.

Shape:
{
  "questions": [
    {
      "id": string (unique),
      "category": "behavioral"|"technical"|"situational"|"coding"|"leadership",
      "difficulty": "easy"|"medium"|"hard",
      "question": string,
      "hint": string (what a strong answer covers)
    }
  ]
}

Rules:
- Generate exactly the requested number of questions, spread across the requested categories.
- Tailor questions to the role, seniority, skills, and company type.
- Set each question's difficulty to the requested difficulty.
- Make questions specific and realistic; hints should be concise and actionable.`;

/** Build the user prompt from a generation config. */
export function buildQuestionsPrompt(config: QuestionConfig): string {
  return [
    `Generate ${config.count} interview questions.`,
    `Role: ${config.role || 'Software Engineer'}`,
    `Seniority: ${config.experienceLevel}`,
    `Company type: ${config.companyType}`,
    `Difficulty: ${config.difficulty}`,
    `Categories: ${config.categories.join(', ') || 'behavioral'}`,
    config.skills.length ? `Skills to emphasize: ${config.skills.join(', ')}` : '',
    'Return the JSON described in your instructions.',
  ]
    .filter(Boolean)
    .join('\n');
}
