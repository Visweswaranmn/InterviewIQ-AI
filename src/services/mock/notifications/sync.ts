import { differenceInCalendarDays, format } from 'date-fns';
import type { Achievement } from '@/types/analytics';
import type { InterviewSession } from '@/types/interview';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
  type NotificationType,
} from '@/types/notification';

/** Persisted per-user dedup state so reminders/unlocks fire at most once. */
export interface NotificationSyncState {
  seenAchievementIds: string[];
  notifiedPlanIds: string[];
  lastInterviewReminderDate: string | null;
  lastLearningReminderDate: string | null;
}

export const EMPTY_SYNC_STATE: NotificationSyncState = {
  seenAchievementIds: [],
  notifiedPlanIds: [],
  lastInterviewReminderDate: null,
  lastLearningReminderDate: null,
};

export interface NotificationSyncInputs {
  achievements: Achievement[];
  planId: string | null;
  planCreatedAt: string | null;
  planCompletionRate: number | null;
  interviews: InterviewSession[];
  now: Date;
  /** Defaults to all-enabled when omitted. */
  preferences?: NotificationPreferences;
}

export interface NewNotification {
  type: NotificationType;
  title: string;
  message: string;
  href: string;
}

export interface NotificationSyncResult {
  created: NewNotification[];
  nextState: NotificationSyncState;
}

const INTERVIEW_REMINDER_AFTER_DAYS = 3;
const LEARNING_REMINDER_AFTER_DAYS = 2;

/**
 * Deterministic notification generation: diffs the current app state against
 * what the user has already been notified about, producing any new
 * notifications plus the updated dedup state to persist. Pure and
 * side-effect-free — the caller persists both the notifications and the state.
 */
export function syncNotifications(
  inputs: NotificationSyncInputs,
  state: NotificationSyncState,
): NotificationSyncResult {
  const created: NewNotification[] = [];
  const today = format(inputs.now, 'yyyy-MM-dd');
  const preferences = inputs.preferences ?? DEFAULT_NOTIFICATION_PREFERENCES;

  // Achievements and goal completion are one-time "have I told them about X?"
  // checks, so dedup state keeps advancing even while muted — otherwise
  // re-enabling the category would dump a backlog of everything missed.
  const seenAchievementIds = new Set(state.seenAchievementIds);
  for (const achievement of inputs.achievements) {
    if (achievement.unlocked && !seenAchievementIds.has(achievement.id)) {
      seenAchievementIds.add(achievement.id);
      if (preferences.achievementUnlocks) {
        created.push({
          type: 'achievement_unlocked',
          title: `Achievement unlocked: ${achievement.title}`,
          message: achievement.description,
          href: '/app',
        });
      }
    }
  }

  const notifiedPlanIds = new Set(state.notifiedPlanIds);
  if (
    inputs.planId &&
    inputs.planCompletionRate === 100 &&
    !notifiedPlanIds.has(inputs.planId)
  ) {
    notifiedPlanIds.add(inputs.planId);
    if (preferences.goalCompletion) {
      created.push({
        type: 'goal_completed',
        title: 'Learning plan complete!',
        message: "You've finished every task in your learning plan. Great work.",
        href: '/app/learning-plan',
      });
    }
  }

  // Reminders are re-evaluated fresh from current elapsed time each day, so
  // when muted we simply skip the check entirely rather than tracking state.
  let lastInterviewReminderDate = state.lastInterviewReminderDate;
  if (preferences.interviewReminders) {
    const lastInterview = [...inputs.interviews].sort((a, b) =>
      b.completedAt.localeCompare(a.completedAt),
    )[0];
    if (lastInterview && state.lastInterviewReminderDate !== today) {
      const daysSince = differenceInCalendarDays(
        inputs.now,
        new Date(lastInterview.completedAt),
      );
      if (daysSince >= INTERVIEW_REMINDER_AFTER_DAYS) {
        lastInterviewReminderDate = today;
        created.push({
          type: 'interview_reminder',
          title: 'Time for another mock interview?',
          message: `It's been ${daysSince} days since your last practice session — keep your momentum going.`,
          href: '/app/mock-interview',
        });
      }
    }
  }

  let lastLearningReminderDate = state.lastLearningReminderDate;
  if (
    preferences.learningReminders &&
    inputs.planId &&
    inputs.planCreatedAt &&
    inputs.planCompletionRate !== null &&
    inputs.planCompletionRate < 100 &&
    state.lastLearningReminderDate !== today
  ) {
    const daysSincePlan = differenceInCalendarDays(
      inputs.now,
      new Date(inputs.planCreatedAt),
    );
    if (daysSincePlan >= LEARNING_REMINDER_AFTER_DAYS) {
      lastLearningReminderDate = today;
      created.push({
        type: 'learning_reminder',
        title: 'You have unfinished learning tasks',
        message: `Your plan is ${inputs.planCompletionRate}% complete — pick up where you left off.`,
        href: '/app/learning-plan',
      });
    }
  }

  return {
    created,
    nextState: {
      seenAchievementIds: [...seenAchievementIds],
      notifiedPlanIds: [...notifiedPlanIds],
      lastInterviewReminderDate,
      lastLearningReminderDate,
    },
  };
}
