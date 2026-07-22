import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { InterviewFeedback } from '@/types/feedback';
import { createId } from '@/lib/utils';
import { feedbackDb } from './feedback-db';

function makeFeedback(sessionId: string): InterviewFeedback {
  const dim = { score: 70, assessment: 'ok', suggestions: [] };
  return {
    id: createId('fb'),
    sessionId,
    createdAt: new Date().toISOString(),
    generatedBy: 'mock',
    overallScore: 70,
    summary: 'Solid.',
    dimensions: {
      confidence: dim,
      communication: dim,
      technicalAccuracy: dim,
      grammar: dim,
      clarity: dim,
      completeness: dim,
      professionalism: dim,
    },
    improvementPlan: [],
  };
}

describe('feedbackDb', () => {
  it('saves and fetches feedback by session id', async () => {
    const sessionId = createId('int');
    await feedbackDb.save(makeFeedback(sessionId));
    const stored = await feedbackDb.getBySession(sessionId);
    expect(stored?.sessionId).toBe(sessionId);
    expect(stored?.overallScore).toBe(70);
  });

  it('returns undefined for a session with no feedback', async () => {
    expect(await feedbackDb.getBySession(createId('int'))).toBeUndefined();
  });

  it('overwrites feedback on re-save (one per session)', async () => {
    const sessionId = createId('int');
    await feedbackDb.save(makeFeedback(sessionId));
    await feedbackDb.save({ ...makeFeedback(sessionId), overallScore: 85 });
    expect((await feedbackDb.getBySession(sessionId))?.overallScore).toBe(85);
  });

  it('removes feedback by session id', async () => {
    const sessionId = createId('int');
    await feedbackDb.save(makeFeedback(sessionId));
    await feedbackDb.remove(sessionId);
    expect(await feedbackDb.getBySession(sessionId)).toBeUndefined();
  });
});
