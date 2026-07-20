import { z } from 'zod';
import type {
  ChatMessage,
  InterviewConfig,
  InterviewTurnContent,
} from '@/types/interview';
import type { QuestionConfig } from '@/types/question';
import type { AiProviderId } from '@/services/ai';
import { getAiClient } from '@/services/ai';
import { generateQuestionsHeuristic } from '../questions/heuristic';

export const interviewTurnSchema = z.object({
  reply: z.string().min(1),
  isFinal: z.boolean(),
}) satisfies z.ZodType<InterviewTurnContent>;

const ACKS = [
  'Thanks for sharing that.',
  'Got it — that makes sense.',
  'Appreciate the detail.',
  'Interesting, thank you.',
  'Good, let’s keep going.',
];

/** Stable numeric seed from a string, so a session's questions stay consistent. */
function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Map an interview config to a question-generation config. */
function toQuestionConfig(config: InterviewConfig): QuestionConfig {
  return {
    role: config.role,
    experienceLevel: config.experienceLevel,
    skills: [],
    companyType: 'any',
    difficulty: 'medium',
    categories: config.focus.length > 0 ? config.focus : ['behavioral'],
    count: config.questionCount,
  };
}

/**
 * Deterministic interviewer turn. It derives which question to ask from how many
 * the interviewer has already asked, drawing from a session-stable question list
 * so the conversation flows without repeats and ends after `questionCount`.
 */
export function interviewTurnHeuristic(
  config: InterviewConfig,
  messages: ChatMessage[],
): InterviewTurnContent {
  const asked = messages.filter((m) => m.role === 'interviewer').length;
  const seed = hashSeed(config.role + config.focus.join(',') + config.questionCount);
  const { questions } = generateQuestionsHeuristic(toQuestionConfig(config), seed);

  if (asked >= config.questionCount) {
    return {
      reply:
        "That's all my questions. Thanks for your time — I'll put together your summary now.",
      isFinal: true,
    };
  }

  const question = questions[asked]?.question ?? 'Tell me about yourself.';

  if (asked === 0) {
    return {
      reply: `Hi! I'll be your interviewer today for the ${config.role || 'role'}. We'll go through ${config.questionCount} questions — take your time. Let's start:\n\n${question}`,
      isFinal: false,
    };
  }

  const ack = ACKS[asked % ACKS.length];
  return { reply: `${ack}\n\n${question}`, isFinal: false };
}

const TURN_SYSTEM = `You are a friendly but professional technical interviewer conducting a mock interview.
Ask one question at a time and wait for the candidate's answer. Keep replies concise: a brief acknowledgment of their last answer, then the next question. Do not answer the questions yourself.
Return ONLY JSON: { "reply": string, "isFinal": boolean }. Set "isFinal" to true (with a short closing message and no new question) once you've asked the planned number of questions and the candidate has answered the last one.`;

function buildTurnPrompt(config: InterviewConfig, messages: ChatMessage[]): string {
  const transcript = messages
    .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n');
  return [
    `Role: ${config.role}`,
    `Seniority: ${config.experienceLevel}`,
    `Focus areas: ${config.focus.join(', ') || 'general'}`,
    `Planned questions: ${config.questionCount}`,
    '',
    'Conversation so far:',
    transcript || '(none yet — greet the candidate and ask the first question)',
    '',
    'Produce the interviewer\'s next turn as JSON.',
  ].join('\n');
}

export interface InterviewTurnResult {
  content: InterviewTurnContent;
  generatedBy: AiProviderId;
}

/** Generate the interviewer's next turn via the active AI client. */
export async function runInterviewTurn(
  config: InterviewConfig,
  messages: ChatMessage[],
): Promise<InterviewTurnResult> {
  const ai = getAiClient();
  const content = await ai.generateJson({
    system: TURN_SYSTEM,
    prompt: buildTurnPrompt(config, messages),
    schema: interviewTurnSchema,
    mock: () => interviewTurnHeuristic(config, messages),
    temperature: 0.7,
  });
  return { content, generatedBy: ai.id };
}
