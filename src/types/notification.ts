export type NotificationType =
  | 'interview_reminder'
  | 'learning_reminder'
  | 'goal_completed'
  | 'achievement_unlocked';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  /** In-app route to navigate to when the notification is opened. */
  href: string;
  createdAt: string;
  read: boolean;
}

export interface NotificationsResponse {
  items: AppNotification[];
  unreadCount: number;
}

/** Per-category opt-in/out, set on the Settings page and enforced server-side. */
export interface NotificationPreferences {
  interviewReminders: boolean;
  learningReminders: boolean;
  goalCompletion: boolean;
  achievementUnlocks: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  interviewReminders: true,
  learningReminders: true,
  goalCompletion: true,
  achievementUnlocks: true,
};
