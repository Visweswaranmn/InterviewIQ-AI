import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createId } from '@/lib/utils';
import {
  interviewDb,
  toPublicInterview,
  type StoredInterview,
} from './interview-db';

function makeSession(userId: string, overrides: Partial<StoredInterview> = {}): StoredInterview {
  return {
    id: createId('int'),
    userId,
    config: {
      role: 'Frontend Engineer',
      experienceLevel: 'mid',
      focus: ['behavioral'],
      questionCount: 3,
    },
    messages: [],
    startedAt: '2026-07-01T00:00:00Z',
    completedAt: '2026-07-01T00:10:00Z',
    durationSec: 600,
    summary: { overallScore: 70, summary: 'Good.', strengths: [], improvements: [] },
    generatedBy: 'mock',
    ...overrides,
  };
}

describe('interviewDb', () => {
  let userId: string;
  beforeEach(() => {
    userId = createId('usr');
  });

  it('saves and lists sessions per user, newest first', async () => {
    await interviewDb.save(makeSession(userId, { completedAt: '2026-01-01T00:00:00Z' }));
    await interviewDb.save(makeSession(userId, { completedAt: '2026-06-01T00:00:00Z' }));
    await interviewDb.save(makeSession(createId('usr')));

    const list = await interviewDb.listByUser(userId);
    expect(list).toHaveLength(2);
    expect(list[0]?.completedAt).toBe('2026-06-01T00:00:00Z');
  });

  it('fetches a session by id', async () => {
    const session = makeSession(userId);
    await interviewDb.save(session);
    expect((await interviewDb.get(session.id))?.id).toBe(session.id);
  });

  it('omits userId from public sessions', () => {
    expect('userId' in toPublicInterview(makeSession(userId))).toBe(false);
  });

  it('removes a session by id', async () => {
    const session = makeSession(userId);
    await interviewDb.save(session);
    await interviewDb.remove(session.id);
    expect(await interviewDb.get(session.id)).toBeUndefined();
  });
});
