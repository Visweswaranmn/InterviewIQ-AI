import { create } from 'zustand';
import type {
  ChatMessage,
  InterviewConfig,
  InterviewSession,
} from '@/types/interview';

export type InterviewPhase = 'setup' | 'active' | 'summarizing' | 'completed';

interface InterviewState {
  phase: InterviewPhase;
  config: InterviewConfig | null;
  messages: ChatMessage[];
  /** Epoch ms when the interview began, for the elapsed timer. */
  startedAt: number | null;
  isInterviewerTyping: boolean;
  /** The persisted session once the interview is complete. */
  session: InterviewSession | null;

  begin: (config: InterviewConfig) => void;
  pushMessage: (message: ChatMessage) => void;
  setTyping: (typing: boolean) => void;
  setSummarizing: () => void;
  finish: (session: InterviewSession) => void;
  reset: () => void;
}

/**
 * Ephemeral state for the in-progress interview. Deliberately not persisted —
 * a session is only durable once completed (saved server-side). Reset when a
 * new interview starts or the user leaves.
 */
export const useInterviewStore = create<InterviewState>((set) => ({
  phase: 'setup',
  config: null,
  messages: [],
  startedAt: null,
  isInterviewerTyping: false,
  session: null,

  begin: (config) =>
    set({
      phase: 'active',
      config,
      messages: [],
      startedAt: Date.now(),
      session: null,
    }),
  pushMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setTyping: (typing) => set({ isInterviewerTyping: typing }),
  setSummarizing: () => set({ phase: 'summarizing', isInterviewerTyping: false }),
  finish: (session) => set({ phase: 'completed', session }),
  reset: () =>
    set({
      phase: 'setup',
      config: null,
      messages: [],
      startedAt: null,
      isInterviewerTyping: false,
      session: null,
    }),
}));

/** Count of questions the interviewer has asked so far. */
export function questionsAsked(messages: ChatMessage[]): number {
  return messages.filter((m) => m.role === 'interviewer').length;
}
