import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createId } from '@/lib/utils';
import { DEFAULT_NOTIFICATION_PREFERENCES } from '@/types/notification';
import { EMPTY_SYNC_STATE } from '../notifications/sync';
import { DEFAULT_SETTINGS, settingsDb } from '../settings-db';
import { db } from '../db';
import { resumeDb } from '../resume-db';
import { analysisDb } from '../analysis-db';
import { atsDb } from '../ats-db';
import { bookmarksDb } from '../bookmarks-db';
import { interviewDb } from '../interview-db';
import { feedbackDb } from '../feedback-db';
import { learningDb } from '../learning-db';
import { notificationsDb } from '../notifications-db';
import { notificationStateDb } from '../notification-state-db';
import { deleteUserAccount } from './delete-account';

/**
 * Seeds one record in every store for a given user, mirroring the exact
 * shapes each store's own test file uses. Returns the ids needed to verify
 * deletion (resume/version/session ids).
 */
async function seedFullAccount(userId: string) {
  db.insert({
    id: userId,
    name: 'Test User',
    email: `${userId}@example.com`,
    avatarColor: '#000000',
    createdAt: new Date().toISOString(),
    passwordHash: 'irrelevant',
  });

  const versionId = createId('rev');
  const resumeId = createId('res');
  const now = new Date().toISOString();
  await resumeDb.save({
    id: resumeId,
    userId,
    name: 'My Resume',
    isPrimary: true,
    createdAt: now,
    updatedAt: now,
    currentVersionId: versionId,
    versions: [
      {
        id: versionId,
        versionNumber: 1,
        fileName: 'resume.pdf',
        fileType: 'pdf',
        fileSize: 1024,
        uploadedAt: now,
        extractedText: 'Experienced engineer',
      },
    ],
  });
  await resumeDb.putFile(versionId, new Blob(['pdf-bytes']));

  await analysisDb.save({
    id: createId('anl'),
    resumeId,
    versionId,
    createdAt: now,
    generatedBy: 'mock',
    overallScore: 80,
    summary: 'Solid resume.',
    atsCompatibility: { score: 80, notes: 'Good.' },
    strengths: [],
    weaknesses: [],
    keywords: { present: [], missing: [] },
    grammarIssues: [],
    formattingSuggestions: [],
    recommendations: [],
    extractedInfo: { skills: [], links: [] },
  });

  await atsDb.save({
    id: createId('ats'),
    resumeId,
    versionId,
    createdAt: now,
    generatedBy: 'mock',
    hasJobDescription: false,
    overallScore: 75,
    summary: 'Decent ATS match.',
    dimensions: {
      keywordMatch: { score: 70, detail: 'x' },
      skillsMatch: { score: 70, detail: 'x' },
      experienceMatch: { score: 70, detail: 'x' },
      formatting: { score: 70, detail: 'x' },
      education: { score: 70, detail: 'x' },
    },
    checklist: [],
  });

  const bookmarkId = createId('q');
  await bookmarksDb.save({
    id: bookmarkId,
    category: 'technical',
    difficulty: 'medium',
    question: 'Explain how React works.',
    hint: 'Cover the virtual DOM.',
    role: 'Frontend Engineer',
    userId,
    bookmarkedAt: now,
  });

  const sessionId = createId('int');
  await interviewDb.save({
    id: sessionId,
    userId,
    config: {
      role: 'Frontend Engineer',
      experienceLevel: 'mid',
      focus: ['behavioral'],
      questionCount: 1,
    },
    messages: [],
    startedAt: now,
    completedAt: now,
    durationSec: 300,
    summary: { overallScore: 70, summary: 'Good.', strengths: [], improvements: [] },
    generatedBy: 'mock',
  });

  const feedbackDim = { score: 70, assessment: 'ok', suggestions: [] };
  await feedbackDb.save({
    id: createId('fb'),
    sessionId,
    createdAt: now,
    generatedBy: 'mock',
    overallScore: 70,
    summary: 'Solid.',
    dimensions: {
      confidence: feedbackDim,
      communication: feedbackDim,
      technicalAccuracy: feedbackDim,
      grammar: feedbackDim,
      clarity: feedbackDim,
      completeness: feedbackDim,
      professionalism: feedbackDim,
    },
    improvementPlan: [],
  });

  await learningDb.save({
    id: createId('plan'),
    userId,
    createdAt: now,
    generatedBy: 'mock',
    weakAreas: [],
    weeklyGoals: [],
    dailyTasks: [],
    recommendedTopics: [],
    config: {
      role: 'Frontend Engineer',
      experienceLevel: 'mid',
      focusAreas: [],
      durationWeeks: 1,
    },
  });

  const notificationId = createId('notif');
  await notificationsDb.save({
    id: notificationId,
    userId,
    type: 'achievement_unlocked',
    title: 'Achievement unlocked',
    message: 'Nice work.',
    href: '/app',
    createdAt: now,
    read: false,
  });

  await notificationStateDb.save(userId, {
    seenAchievementIds: ['first-interview'],
    notifiedPlanIds: [],
    lastInterviewReminderDate: null,
    lastLearningReminderDate: null,
  });

  await settingsDb.save(userId, {
    language: 'es',
    notificationPreferences: { ...DEFAULT_NOTIFICATION_PREFERENCES, goalCompletion: false },
  });

  return { resumeId, versionId, bookmarkId, sessionId, notificationId };
}

describe('deleteUserAccount', () => {
  let userId: string;
  let otherUserId: string;
  let seeded: Awaited<ReturnType<typeof seedFullAccount>>;
  let otherSeeded: Awaited<ReturnType<typeof seedFullAccount>>;

  beforeEach(async () => {
    userId = createId('usr');
    otherUserId = createId('usr');
    seeded = await seedFullAccount(userId);
    otherSeeded = await seedFullAccount(otherUserId);
  });

  it('removes the auth user record', async () => {
    await deleteUserAccount(userId);
    expect(db.findById(userId)).toBeUndefined();
    expect(db.findById(otherUserId)).toBeDefined();
  });

  it('removes the resume, its file blob, analysis, and ATS score', async () => {
    await deleteUserAccount(userId);

    expect(await resumeDb.getById(seeded.resumeId)).toBeUndefined();
    expect(await resumeDb.getFile(seeded.versionId)).toBeUndefined();
    expect(await analysisDb.getByVersion(seeded.versionId)).toBeUndefined();
    expect(await atsDb.getByVersion(seeded.versionId)).toBeUndefined();
  });

  it('removes bookmarks, interviews, and feedback', async () => {
    await deleteUserAccount(userId);

    expect(await bookmarksDb.listByUser(userId)).toHaveLength(0);
    expect(await interviewDb.get(seeded.sessionId)).toBeUndefined();
    expect(await feedbackDb.getBySession(seeded.sessionId)).toBeUndefined();
  });

  it('removes the learning plan, notifications, notification state, and settings', async () => {
    await deleteUserAccount(userId);

    expect(await learningDb.getByUser(userId)).toBeUndefined();
    expect(await notificationsDb.listByUser(userId)).toHaveLength(0);
    expect(await notificationStateDb.getByUser(userId)).toEqual(EMPTY_SYNC_STATE);
    expect(await settingsDb.getByUser(userId)).toEqual(DEFAULT_SETTINGS);
  });

  it('never touches another user\'s data', async () => {
    await deleteUserAccount(userId);

    expect(db.findById(otherUserId)).toBeDefined();
    expect(await resumeDb.getById(otherSeeded.resumeId)).toBeDefined();
    expect(await resumeDb.getFile(otherSeeded.versionId)).toBeDefined();
    expect(await analysisDb.getByVersion(otherSeeded.versionId)).toBeDefined();
    expect(await atsDb.getByVersion(otherSeeded.versionId)).toBeDefined();
    expect(await bookmarksDb.listByUser(otherUserId)).toHaveLength(1);
    expect(await interviewDb.get(otherSeeded.sessionId)).toBeDefined();
    expect(await feedbackDb.getBySession(otherSeeded.sessionId)).toBeDefined();
    expect(await learningDb.getByUser(otherUserId)).toBeDefined();
    expect(await notificationsDb.listByUser(otherUserId)).toHaveLength(1);
    expect((await notificationStateDb.getByUser(otherUserId)).seenAchievementIds).toEqual([
      'first-interview',
    ]);
    expect((await settingsDb.getByUser(otherUserId)).language).toBe('es');
  });
});
