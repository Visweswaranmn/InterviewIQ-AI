import type { InterviewSession } from '@/types/interview';
import { idbDelete, idbGet, idbGetAll, idbPut, STORES } from './idb';

/** Stored session adds the owning user (never sent to the client). */
export interface StoredInterview extends InterviewSession {
  userId: string;
}

export function toPublicInterview(session: StoredInterview): InterviewSession {
  const { userId: _userId, ...rest } = session;
  return rest;
}

export const interviewDb = {
  async listByUser(userId: string): Promise<StoredInterview[]> {
    const all = await idbGetAll<StoredInterview>(STORES.interviews);
    return all
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  },

  get(id: string): Promise<StoredInterview | undefined> {
    return idbGet<StoredInterview>(STORES.interviews, id);
  },

  async save(session: StoredInterview): Promise<StoredInterview> {
    await idbPut(STORES.interviews, session);
    return session;
  },

  remove(id: string): Promise<undefined> {
    return idbDelete(STORES.interviews, id);
  },
};
