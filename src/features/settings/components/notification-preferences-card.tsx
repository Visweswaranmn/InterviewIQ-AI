import { Bell } from 'lucide-react';
import type { NotificationPreferences } from '@/types/notification';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useSettings, useUpdateSettings } from '../hooks/use-settings';

const TOGGLES: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  {
    key: 'interviewReminders',
    label: 'Interview reminders',
    description: 'Nudge me when I haven\'t practiced in a few days.',
  },
  {
    key: 'learningReminders',
    label: 'Learning reminders',
    description: 'Nudge me about unfinished learning-plan tasks.',
  },
  {
    key: 'goalCompletion',
    label: 'Goal completion',
    description: 'Tell me when I finish a learning plan.',
  },
  {
    key: 'achievementUnlocks',
    label: 'Achievement unlocks',
    description: 'Tell me when I unlock a new achievement.',
  },
];

export function NotificationPreferencesCard() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const prefs = settings?.notificationPreferences;

  const toggle = (key: keyof NotificationPreferences, value: boolean) => {
    update.mutate({ notificationPreferences: { [key]: value } });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="size-4 text-muted-foreground" aria-hidden />
          Notification preferences
        </CardTitle>
        <CardDescription>
          Choose which notifications land in your notification center.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {TOGGLES.map((item) => (
          <div key={item.key} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
            <Checkbox
              aria-label={item.label}
              checked={prefs?.[item.key] ?? true}
              disabled={!prefs}
              onChange={(e) => toggle(item.key, e.target.checked)}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
