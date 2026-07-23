import type { AtsScore } from '@/types/ats';
import { idbDelete, idbGet, idbPut, STORES } from './idb';

// Stores ATS scores, keyed by the resume version each one describes.
export const atsDb = {
  getByVersion(versionId: string): Promise<AtsScore | undefined> {
    return idbGet<AtsScore>(STORES.atsScores, versionId);
  },

  async save(score: AtsScore): Promise<AtsScore> {
    await idbPut(STORES.atsScores, score);
    return score;
  },

  remove(versionId: string): Promise<undefined> {
    return idbDelete(STORES.atsScores, versionId);
  },

  // Flip one checklist item's done state and save it back.
  async toggleChecklistItem(
    versionId: string,
    itemId: string,
    done: boolean,
  ): Promise<AtsScore | undefined> {
    const score = await this.getByVersion(versionId);
    if (!score) return undefined;
    const updated: AtsScore = {
      ...score,
      checklist: score.checklist.map((item) =>
        item.id === itemId ? { ...item, done } : item,
      ),
    };
    return this.save(updated);
  },
};
