import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ResumeVersion } from '@/types/resume';
import { createId } from '@/lib/utils';
import { resumeDb, toPublicResume, type StoredResume } from './resume-db';

function makeVersion(): ResumeVersion {
  return {
    id: createId('rev'),
    versionNumber: 1,
    fileName: 'resume.pdf',
    fileType: 'pdf',
    fileSize: 1024,
    uploadedAt: new Date().toISOString(),
    extractedText: 'Experienced engineer',
  };
}

function makeResume(userId: string, overrides: Partial<StoredResume> = {}): StoredResume {
  const version = makeVersion();
  const now = new Date().toISOString();
  return {
    id: createId('res'),
    userId,
    name: 'My Resume',
    isPrimary: false,
    createdAt: now,
    updatedAt: now,
    currentVersionId: version.id,
    versions: [version],
    ...overrides,
  };
}

describe('resumeDb', () => {
  // Each test uses a unique user id so IndexedDB state never leaks across tests.
  let userId: string;
  beforeEach(() => {
    userId = createId('usr');
  });

  it('saves and lists resumes for a user', async () => {
    await resumeDb.save(makeResume(userId, { name: 'Alpha' }));
    await resumeDb.save(makeResume(userId, { name: 'Beta' }));
    await resumeDb.save(makeResume(createId('usr'), { name: 'Other user' }));

    const list = await resumeDb.listByUser(userId);
    expect(list).toHaveLength(2);
    expect(list.map((r) => r.name).sort()).toEqual(['Alpha', 'Beta']);
  });

  it('sorts resumes by most recently updated', async () => {
    await resumeDb.save(
      makeResume(userId, { name: 'Older', updatedAt: '2026-01-01T00:00:00Z' }),
    );
    await resumeDb.save(
      makeResume(userId, { name: 'Newer', updatedAt: '2026-06-01T00:00:00Z' }),
    );
    const list = await resumeDb.listByUser(userId);
    expect(list[0]?.name).toBe('Newer');
  });

  it('stores and retrieves a file record per version', async () => {
    // Note: fake-indexeddb doesn't structured-clone Blob in jsdom, so this
    // asserts the get/put key wiring; real Blob round-tripping is verified in
    // the browser.
    const versionId = createId('rev');
    await resumeDb.putFile(versionId, new Blob(['pdf-bytes']));
    expect(await resumeDb.getFile(versionId)).toBeDefined();
  });

  it('removes a resume and its version blobs', async () => {
    const resume = makeResume(userId);
    await resumeDb.save(resume);
    await resumeDb.putFile(resume.versions[0]!.id, new Blob(['x']));

    await resumeDb.remove(resume);

    expect(await resumeDb.getById(resume.id)).toBeUndefined();
    expect(await resumeDb.getFile(resume.versions[0]!.id)).toBeUndefined();
  });

  it('clears the primary flag on other resumes', async () => {
    const first = makeResume(userId, { name: 'First', isPrimary: true });
    const second = makeResume(userId, { name: 'Second', isPrimary: false });
    await resumeDb.save(first);
    await resumeDb.save(second);

    await resumeDb.clearPrimaryExcept(userId, second.id);

    const refreshed = await resumeDb.getById(first.id);
    expect(refreshed?.isPrimary).toBe(false);
  });

  it('omits the internal userId from public resumes', () => {
    const resume = makeResume(userId);
    expect('userId' in toPublicResume(resume)).toBe(false);
  });
});
