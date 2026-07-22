import { describe, expect, it } from 'vitest';
import type { Achievement } from '@/types/analytics';
import type { InterviewSession } from '@/types/interview';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from '@/types/notification';
import {
  EMPTY_SYNC_STATE,
  syncNotifications,
  type NotificationSyncInputs,
} from './sync';

const NOW = new Date('2026-07-21T12:00:00Z');

function achievement(id: string, unlocked: boolean): Achievement {
  return { id, title: id, description: `desc-${id}`, unlocked };
}

function interview(completedAt: string): InterviewSession {
  return {
    id: `int_${completedAt}`,
    config: { role: 'Engineer', experienceLevel: 'mid', focus: ['technical'], questionCount: 1 },
    messages: [],
    startedAt: completedAt,
    completedAt,
    durationSec: 300,
    summary: { overallScore: 70, summary: 'x', strengths: [], improvements: [] },
    generatedBy: 'mock',
  };
}

const baseInputs: NotificationSyncInputs = {
  achievements: [],
  planId: null,
  planCreatedAt: null,
  planCompletionRate: null,
  interviews: [],
  now: NOW,
};

describe('syncNotifications', () => {
  it('produces no notifications with no data', () => {
    const { created } = syncNotifications(baseInputs, EMPTY_SYNC_STATE);
    expect(created).toHaveLength(0);
  });

  it('emits an achievement_unlocked notification the first time an achievement unlocks', () => {
    const { created, nextState } = syncNotifications(
      { ...baseInputs, achievements: [achievement('first-interview', true)] },
      EMPTY_SYNC_STATE,
    );
    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({ type: 'achievement_unlocked' });
    expect(nextState.seenAchievementIds).toContain('first-interview');
  });

  it('does not re-notify an already-seen achievement', () => {
    const state = { ...EMPTY_SYNC_STATE, seenAchievementIds: ['first-interview'] };
    const { created } = syncNotifications(
      { ...baseInputs, achievements: [achievement('first-interview', true)] },
      state,
    );
    expect(created).toHaveLength(0);
  });

  it('ignores locked achievements', () => {
    const { created } = syncNotifications(
      { ...baseInputs, achievements: [achievement('five-interviews', false)] },
      EMPTY_SYNC_STATE,
    );
    expect(created).toHaveLength(0);
  });

  it('emits goal_completed once when a plan reaches 100%, not again on repeat', () => {
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      planId: 'plan_1',
      planCreatedAt: '2026-07-01T00:00:00Z',
      planCompletionRate: 100,
    };
    const first = syncNotifications(inputs, EMPTY_SYNC_STATE);
    expect(first.created).toHaveLength(1);
    expect(first.created[0]).toMatchObject({ type: 'goal_completed' });

    const second = syncNotifications(inputs, first.nextState);
    expect(second.created).toHaveLength(0);
  });

  it('does not emit goal_completed below 100%', () => {
    const { created } = syncNotifications(
      { ...baseInputs, planId: 'plan_1', planCreatedAt: '2026-07-01T00:00:00Z', planCompletionRate: 90 },
      EMPTY_SYNC_STATE,
    );
    expect(created.some((n) => n.type === 'goal_completed')).toBe(false);
  });

  it('reminds about lapsed interview practice after the threshold, once per day', () => {
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      interviews: [interview('2026-07-15T00:00:00Z')], // 6 days before NOW
    };
    const first = syncNotifications(inputs, EMPTY_SYNC_STATE);
    expect(first.created).toHaveLength(1);
    expect(first.created[0]).toMatchObject({ type: 'interview_reminder' });
    expect(first.nextState.lastInterviewReminderDate).toBe('2026-07-21');

    // Same day again — no duplicate.
    const second = syncNotifications(inputs, first.nextState);
    expect(second.created).toHaveLength(0);
  });

  it('does not remind about interview practice below the lapse threshold', () => {
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      interviews: [interview('2026-07-20T00:00:00Z')], // 1 day before NOW
    };
    expect(syncNotifications(inputs, EMPTY_SYNC_STATE).created).toHaveLength(0);
  });

  it('never reminds about interviews for a user who has never taken one', () => {
    expect(syncNotifications(baseInputs, EMPTY_SYNC_STATE).created).toHaveLength(0);
  });

  it('reminds about an incomplete learning plan after the threshold, once per day', () => {
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      planId: 'plan_1',
      planCreatedAt: '2026-07-15T00:00:00Z', // 6 days before NOW
      planCompletionRate: 40,
    };
    const first = syncNotifications(inputs, EMPTY_SYNC_STATE);
    expect(first.created).toHaveLength(1);
    expect(first.created[0]).toMatchObject({ type: 'learning_reminder' });

    const second = syncNotifications(inputs, first.nextState);
    expect(second.created).toHaveLength(0);
  });

  it('does not remind about a freshly-created incomplete plan', () => {
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      planId: 'plan_1',
      planCreatedAt: '2026-07-21T00:00:00Z', // today
      planCompletionRate: 10,
    };
    expect(syncNotifications(inputs, EMPTY_SYNC_STATE).created).toHaveLength(0);
  });

  it('suppresses achievement_unlocked when disabled, but still tracks it as seen', () => {
    const preferences: NotificationPreferences = {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      achievementUnlocks: false,
    };
    const { created, nextState } = syncNotifications(
      { ...baseInputs, achievements: [achievement('first-interview', true)], preferences },
      EMPTY_SYNC_STATE,
    );
    expect(created).toHaveLength(0);
    // Tracked silently so re-enabling later doesn't dump a backlog.
    expect(nextState.seenAchievementIds).toContain('first-interview');

    const reEnabled = syncNotifications(
      { ...baseInputs, achievements: [achievement('first-interview', true)] },
      nextState,
    );
    expect(reEnabled.created).toHaveLength(0);
  });

  it('suppresses goal_completed when disabled, but still tracks it as notified', () => {
    const preferences: NotificationPreferences = {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      goalCompletion: false,
    };
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      planId: 'plan_1',
      planCreatedAt: '2026-07-01T00:00:00Z',
      planCompletionRate: 100,
      preferences,
    };
    const { created, nextState } = syncNotifications(inputs, EMPTY_SYNC_STATE);
    expect(created).toHaveLength(0);
    expect(nextState.notifiedPlanIds).toContain('plan_1');
  });

  it('suppresses interview_reminder when disabled', () => {
    const preferences: NotificationPreferences = {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      interviewReminders: false,
    };
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      interviews: [interview('2026-07-15T00:00:00Z')],
      preferences,
    };
    expect(syncNotifications(inputs, EMPTY_SYNC_STATE).created).toHaveLength(0);
  });

  it('suppresses learning_reminder when disabled', () => {
    const preferences: NotificationPreferences = {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      learningReminders: false,
    };
    const inputs: NotificationSyncInputs = {
      ...baseInputs,
      planId: 'plan_1',
      planCreatedAt: '2026-07-15T00:00:00Z',
      planCompletionRate: 40,
      preferences,
    };
    expect(syncNotifications(inputs, EMPTY_SYNC_STATE).created).toHaveLength(0);
  });

  it('defaults to all-enabled when no preferences are supplied', () => {
    const { created } = syncNotifications(
      { ...baseInputs, achievements: [achievement('first-interview', true)] },
      EMPTY_SYNC_STATE,
    );
    expect(created).toHaveLength(1);
  });

  it('can emit multiple notification types in a single sync', () => {
    const inputs: NotificationSyncInputs = {
      achievements: [achievement('first-interview', true)],
      planId: 'plan_1',
      planCreatedAt: '2026-07-01T00:00:00Z',
      planCompletionRate: 100,
      interviews: [interview('2026-07-10T00:00:00Z')],
      now: NOW,
    };
    const { created } = syncNotifications(inputs, EMPTY_SYNC_STATE);
    const types = created.map((n) => n.type).sort();
    expect(types).toEqual(
      ['achievement_unlocked', 'goal_completed', 'interview_reminder'].sort(),
    );
  });
});
