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
