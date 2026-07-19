import type { ResumeAnalysis } from '@/types/analysis';
import { idbDelete, idbGet, idbPut, STORES } from './idb';

/**
 * Persistence for resume analyses, keyed by the version they describe. Storing
 * per version means switching versions surfaces the matching analysis, and a
 * fresh upload starts without a stale one.
 */
export const analysisDb = {
  getByVersion(versionId: string): Promise<ResumeAnalysis | undefined> {
    return idbGet<ResumeAnalysis>(STORES.analyses, versionId);
  },

  async save(analysis: ResumeAnalysis): Promise<ResumeAnalysis> {
    await idbPut(STORES.analyses, analysis);
    return analysis;
  },

  remove(versionId: string): Promise<undefined> {
    return idbDelete(STORES.analyses, versionId);
  },
};
