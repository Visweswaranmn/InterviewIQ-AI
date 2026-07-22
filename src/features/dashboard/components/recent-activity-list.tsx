import { Link } from 'react-router-dom';
import { FileText, GraduationCap, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { ActivityItem, ActivityType } from '@/types/analytics';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useDateLocale } from '@/features/settings/hooks/use-date-locale';

const ICONS: Record<ActivityType, typeof FileText> = {
  resume: FileText,
  interview: MessageCircle,
  plan: GraduationCap,
};

export function RecentActivityList({ items }: { items: ActivityItem[] }) {
  const locale = useDateLocale();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {items.length === 0 ? (
          <p className="px-6 pb-6 text-sm text-muted-foreground">
            Your activity will show up here once you upload a resume or
            complete a practice session.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => {
              const Icon = ICONS[item.type];
              return (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-accent/50"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.detail ? `${item.detail} · ` : ''}
                        {formatDistanceToNow(new Date(item.at), {
                          addSuffix: true,
                          locale,
                        })}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
