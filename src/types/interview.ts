import type { ExperienceLevel, QuestionCategory } from './question';

export type ChatRole = 'interviewer' | 'candidate';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  at: string;
}

export interface InterviewConfig {
  role: string;
  experienceLevel: ExperienceLevel;
  /** Question categories to draw from. */
  focus: QuestionCategory[];
  /** How many questions the interviewer will ask. */
  questionCount: number;
}

/** One interviewer turn: its message and whether the interview is over. */
export interface InterviewTurnContent {
  reply: string;
  isFinal: boolean;
}

/** The generated wrap-up shown at the end of a session. */
export interface InterviewSummaryContent {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

/** A completed, persisted interview session. */
export interface InterviewSession {
  id: string;
  config: InterviewConfig;
  messages: ChatMessage[];
  startedAt: string;
  completedAt: string;
  durationSec: number;
  summary: InterviewSummaryContent;
  generatedBy: 'gemini' | 'openai' | 'mock';
}

/** Request bodies for the interview endpoints. */
export interface InterviewTurnRequest {
  config: InterviewConfig;
  messages: ChatMessage[];
}

export interface CompleteInterviewRequest {
  config: InterviewConfig;
  messages: ChatMessage[];
  durationSec: number;
}
