import type { AtsScore } from '@/types/ats';
import { apiFetch } from '@/services/api/http';
import { isApiError } from '@/services/api/errors';

// Typed wrappers over the ATS scoring endpoints.
export const atsApi = {
  // Stored score for the current version — null when there isn't one yet.
  async get(resumeId: string): Promise<AtsScore | null> {
    try {
      return await apiFetch<AtsScore>(`/resumes/${resumeId}/ats`);
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  // Score (or re-score), optionally against a pasted job description.
  generate(resumeId: string, jobDescription?: string): Promise<AtsScore> {
    return apiFetch<AtsScore>(`/resumes/${resumeId}/ats`, {
      method: 'POST',
      body: { jobDescription },
    });
  },

  // Flip one checklist item done/undone.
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
