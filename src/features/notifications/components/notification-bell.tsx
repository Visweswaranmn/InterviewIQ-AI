import { Link } from 'react-router-dom';
import { formatDistanceToNow, type Locale } from 'date-fns';
import {
  Award,
  Bell,
  CheckCheck,
  GraduationCap,
  MessageCircle,
  Target,
} from 'lucide-react';
import type { AppNotification, NotificationType } from '@/types/notification';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { useDateLocale } from '@/features/settings/hooks/use-date-locale';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/use-notifications';

const ICONS: Record<NotificationType, typeof Bell> = {
  interview_reminder: MessageCircle,
  learning_reminder: GraduationCap,
  goal_completed: Target,
  achievement_unlocked: Award,
};

/** Bell icon with an unread badge, opening a dropdown notification center. */
export function NotificationBell() {
  const { data } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const locale = useDateLocale();

  return (
    <DropdownMenu
      align="end"
      className="w-80 p-0"
      trigger={(open) => (
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : 'Notifications'
          }
        >
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      )}
    >
      {(close) => (
        <>
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You're all caught up.
            </p>
          ) : (
            <ul className="max-h-96 divide-y divide-border overflow-y-auto">
              {items.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  locale={locale}
                  onOpen={() => {
                    if (!notification.read) markRead.mutate(notification.id);
                    close();
                  }}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </DropdownMenu>
  );
}

function NotificationRow({
  notification,
  onOpen,
  locale,
}: {
  notification: AppNotification;
  onOpen: () => void;
  locale: Locale;
}) {
  const Icon = ICONS[notification.type];
  return (
    <li>
      <Link
        to={notification.href}
        onClick={onOpen}
        className="flex gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
      >
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full',
            notification.read
              ? 'bg-muted text-muted-foreground'
              : 'bg-primary/10 text-primary',
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'text-sm',
              notification.read ? 'text-foreground/80' : 'font-medium',
            )}
          >
            {notification.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {notification.message}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(notification.createdAt), {
              addSuffix: true,
              locale,
            })}
          </p>
        </div>
        {!notification.read && (
          <span
            className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
            aria-hidden
          />
        )}
      </Link>
    </li>
  );
}
