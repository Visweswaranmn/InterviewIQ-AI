import type {
  ChatMessage,
  InterviewConfig,
  InterviewSession,
  InterviewTurnContent,
} from '@/types/interview';
import type { AiProviderId } from '@/services/ai';
import { apiFetch } from '@/services/api/http';

export type TurnResponse = InterviewTurnContent & { generatedBy: AiProviderId };

export const interviewApi = {
  turn(config: InterviewConfig, messages: ChatMessage[]): Promise<TurnResponse> {
    return apiFetch<TurnResponse>('/interviews/turn', {
      method: 'POST',
      body: { config, messages },
    });
  },

  complete(
    config: InterviewConfig,
    messages: ChatMessage[],
    durationSec: number,
  ): Promise<InterviewSession> {
    return apiFetch<InterviewSession>('/interviews', {
      method: 'POST',
      body: { config, messages, durationSec },
    });
  },

  list(): Promise<InterviewSession[]> {
    return apiFetch<InterviewSession[]>('/interviews');
  },

  get(id: string): Promise<InterviewSession> {
    return apiFetch<InterviewSession>(`/interviews/${id}`);
  },
};
