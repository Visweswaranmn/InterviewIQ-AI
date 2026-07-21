import type { InterviewFeedback } from '@/types/feedback';
import { apiFetch } from '@/services/api/http';
import { isApiError } from '@/services/api/errors';

export const feedbackApi = {
  /** Stored feedback for a session, or null if none exists yet. */
  async get(sessionId: string): Promise<InterviewFeedback | null> {
    try {
      return await apiFetch<InterviewFeedback>(
        `/interviews/${sessionId}/feedback`,
      );
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  /** Generate (or re-generate) detailed feedback for a session. */
  generate(sessionId: string): Promise<InterviewFeedback> {
    return apiFetch<InterviewFeedback>(`/interviews/${sessionId}/feedback`, {
      method: 'POST',
    });
  },
};
