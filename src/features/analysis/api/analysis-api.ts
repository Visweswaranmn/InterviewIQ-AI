import type { ResumeAnalysis } from '@/types/analysis';
import { apiFetch } from '@/services/api/http';
import { isApiError } from '@/services/api/errors';

/** Typed wrappers over the resume-analysis endpoints. */
export const analysisApi = {
  /** Latest analysis for the resume's current version, or null if none exists. */
  async get(resumeId: string): Promise<ResumeAnalysis | null> {
    try {
      return await apiFetch<ResumeAnalysis>(`/resumes/${resumeId}/analysis`);
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  /** Run (or re-run) analysis for the current version. */
  run(resumeId: string): Promise<ResumeAnalysis> {
    return apiFetch<ResumeAnalysis>(`/resumes/${resumeId}/analysis`, {
      method: 'POST',
    });
  },
};
