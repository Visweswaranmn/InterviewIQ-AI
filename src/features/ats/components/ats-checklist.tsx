import type { AtsChecklistItem } from '@/types/ats';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useToggleChecklist } from '../hooks/use-ats';

const PRIORITY_VARIANT = {
  high: 'destructive',
  medium: 'warning',
  low: 'secondary',
} as const;

/** Actionable, checkable improvement list with a completion progress bar. */
export function AtsChecklist({
  resumeId,
  checklist,
}: {
  resumeId: string;
  checklist: AtsChecklistItem[];
}) {
  const toggle = useToggleChecklist(resumeId);
  const done = checklist.filter((i) => i.done).length;
  const percent = checklist.length
    ? Math.round((done / checklist.length) * 100)
    : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Improvement checklist</CardTitle>
            <CardDescription>
              Work through these to raise your ATS score.
            </CardDescription>
          </div>
          <span className="shrink-0 text-sm font-medium text-muted-foreground">
            {done}/{checklist.length}
          </span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Checklist completion"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {checklist.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-accent/50"
            >
              <span className="pt-0.5">
                <Checkbox
                  id={item.id}
                  checked={item.done}
                  onChange={(e) =>
                    toggle.mutate({ itemId: item.id, done: e.target.checked })
                  }
                />
              </span>
              <label
                htmlFor={item.id}
                className={cn(
                  'flex-1 cursor-pointer text-sm',
                  item.done && 'text-muted-foreground line-through',
                )}
              >
                {item.label}
              </label>
              <Badge
                variant={PRIORITY_VARIANT[item.priority]}
                className="shrink-0 capitalize"
              >
                {item.priority}
              </Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
