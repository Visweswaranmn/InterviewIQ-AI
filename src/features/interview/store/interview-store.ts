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
  startedAt: number | null; // epoch ms, drives the elapsed timer
  isInterviewerTyping: boolean;
  session: InterviewSession | null; // set once the interview is finished

  begin: (config: InterviewConfig) => void;
  pushMessage: (message: ChatMessage) => void;
  setTyping: (typing: boolean) => void;
  setSummarizing: () => void;
  finish: (session: InterviewSession) => void;
  reset: () => void;
}

// Scratch state for the interview that's currently happening. Not persisted on
// purpose — a session only becomes durable once it's finished and saved
// server-side. Blown away when a new interview starts or the user navigates off.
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

// How many questions the interviewer has asked so far.
export function questionsAsked(messages: ChatMessage[]): number {
  return messages.filter((m) => m.role === 'interviewer').length;
}
