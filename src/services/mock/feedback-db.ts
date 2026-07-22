import type { InterviewFeedback } from '@/types/feedback';
import { idbDelete, idbGet, idbPut, STORES } from './idb';

/** Persistence for interview feedback, keyed by the session it evaluates. */
export const feedbackDb = {
  getBySession(sessionId: string): Promise<InterviewFeedback | undefined> {
    return idbGet<InterviewFeedback>(STORES.feedback, sessionId);
  },

  async save(feedback: InterviewFeedback): Promise<InterviewFeedback> {
    await idbPut(STORES.feedback, feedback);
    return feedback;
  },

  remove(sessionId: string): Promise<undefined> {
    return idbDelete(STORES.feedback, sessionId);
  },
};
