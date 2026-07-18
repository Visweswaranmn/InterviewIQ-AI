import type { Resume, ResumeVersion } from '@/types/resume';
import { idbDelete, idbGet, idbGetAll, idbPut, STORES } from './idb';

/** Stored shape adds the owning user; the client never sees `userId`. */
export interface StoredResume extends Resume {
  userId: string;
}

interface ResumeFileRecord {
  id: string;
  blob: Blob;
}

/** Strip internal fields before a resume crosses the network boundary. */
export function toPublicResume(resume: StoredResume): Resume {
  const { userId: _userId, ...rest } = resume;
  return rest;
}

export const resumeDb = {
  async listByUser(userId: string): Promise<StoredResume[]> {
    const all = await idbGetAll<StoredResume>(STORES.resumes);
    return all
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  getById(id: string): Promise<StoredResume | undefined> {
    return idbGet<StoredResume>(STORES.resumes, id);
  },

  async save(resume: StoredResume): Promise<StoredResume> {
    await idbPut(STORES.resumes, resume);
    return resume;
  },

  async remove(resume: StoredResume): Promise<void> {
    await Promise.all(
      resume.versions.map((version) =>
        idbDelete(STORES.resumeFiles, version.id),
      ),
    );
    await idbDelete(STORES.resumes, resume.id);
  },

  putFile(versionId: string, blob: Blob): Promise<IDBValidKey> {
    return idbPut<ResumeFileRecord>(STORES.resumeFiles, { id: versionId, blob });
  },

  async getFile(versionId: string): Promise<Blob | undefined> {
    const record = await idbGet<ResumeFileRecord>(
      STORES.resumeFiles,
      versionId,
    );
    return record?.blob;
  },

  deleteFile(versionId: string): Promise<undefined> {
    return idbDelete(STORES.resumeFiles, versionId);
  },

  /** Clear the primary flag on all of a user's resumes except `keepId`. */
  async clearPrimaryExcept(userId: string, keepId: string): Promise<void> {
    const resumes = await this.listByUser(userId);
    await Promise.all(
      resumes
        .filter((r) => r.id !== keepId && r.isPrimary)
        .map((r) => this.save({ ...r, isPrimary: false })),
    );
  },
};

/** Find a version within a resume by id. */
export function findVersion(
  resume: Resume,
  versionId: string,
): ResumeVersion | undefined {
  return resume.versions.find((v) => v.id === versionId);
}
