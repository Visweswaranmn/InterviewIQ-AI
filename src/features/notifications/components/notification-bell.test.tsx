import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { NotificationsResponse } from '@/types/notification';
import { renderWithProviders } from '@/test/utils';

const markRead = vi.fn();
const markAllRead = vi.fn();
let mockData: NotificationsResponse | undefined;

vi.mock('../hooks/use-notifications', () => ({
  useNotifications: () => ({ data: mockData }),
  useMarkNotificationRead: () => ({ mutate: markRead }),
  useMarkAllNotificationsRead: () => ({ mutate: markAllRead }),
}));

import { NotificationBell } from './notification-bell';

const UNREAD: NotificationsResponse = {
  unreadCount: 1,
  items: [
    {
      id: 'n1',
      type: 'achievement_unlocked',
      title: 'Achievement unlocked: First Steps',
      message: 'Complete your first mock interview.',
      href: '/app',
      createdAt: '2026-07-20T00:00:00Z',
      read: false,
    },
    {
      id: 'n2',
      type: 'interview_reminder',
      title: 'Time for another mock interview?',
      message: 'Keep your momentum going.',
      href: '/app/mock-interview',
      createdAt: '2026-07-18T00:00:00Z',
      read: true,
    },
  ],
};

describe('NotificationBell', () => {
  beforeEach(() => {
    mockData = undefined;
    vi.clearAllMocks();
  });

  it('shows the unread count badge', () => {
    mockData = UNREAD;
    renderWithProviders(<NotificationBell />);
    expect(
      screen.getByRole('button', { name: /1 unread/i }),
    ).toBeInTheDocument();
  });

  it('hides the badge when there are no unread notifications', () => {
    mockData = { unreadCount: 0, items: [] };
    renderWithProviders(<NotificationBell />);
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('lists notifications and shows an empty state when there are none', async () => {
    mockData = { unreadCount: 0, items: [] };
    renderWithProviders(<NotificationBell />);
    await userEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByText("You're all caught up.")).toBeInTheDocument();
  });

  it('opens the panel and marks a notification read on click', async () => {
    mockData = UNREAD;
    renderWithProviders(<NotificationBell />);
    await userEvent.click(screen.getByRole('button', { name: /1 unread/i }));
    expect(
      screen.getByText('Achievement unlocked: First Steps'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Achievement unlocked: First Steps'));
    expect(markRead).toHaveBeenCalledWith('n1');
  });

  it('does not re-mark an already-read notification', async () => {
    mockData = UNREAD;
    renderWithProviders(<NotificationBell />);
    await userEvent.click(screen.getByRole('button', { name: /1 unread/i }));
    await userEvent.click(screen.getByText('Time for another mock interview?'));
    expect(markRead).not.toHaveBeenCalled();
  });

  it('marks all notifications read', async () => {
    mockData = UNREAD;
    renderWithProviders(<NotificationBell />);
    await userEvent.click(screen.getByRole('button', { name: /1 unread/i }));
    await userEvent.click(screen.getByRole('button', { name: /mark all read/i }));
    expect(markAllRead).toHaveBeenCalledOnce();
  });
});
