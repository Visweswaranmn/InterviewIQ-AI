import type { AtsScore } from '@/types/ats';
import { apiFetch } from '@/services/api/http';
import { isApiError } from '@/services/api/errors';

/** Typed wrappers over the ATS scoring endpoints. */
export const atsApi = {
  /** Stored ATS score for the current version, or null if none. */
  async get(resumeId: string): Promise<AtsScore | null> {
    try {
      return await apiFetch<AtsScore>(`/resumes/${resumeId}/ats`);
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  /** Generate (or re-generate) a score, optionally against a job description. */
  generate(resumeId: string, jobDescription?: string): Promise<AtsScore> {
    return apiFetch<AtsScore>(`/resumes/${resumeId}/ats`, {
      method: 'POST',
      body: { jobDescription },
    });
  },

  /** Toggle a checklist item's completion state. */
  toggleChecklist(
    resumeId: string,
    itemId: string,
    done: boolean,
  ): Promise<AtsScore> {
    return apiFetch<AtsScore>(`/resumes/${resumeId}/ats/checklist`, {
      method: 'PATCH',
      body: { itemId, done },
    });
  },
};
