import { Clock } from 'lucide-react';
import type { LearningTask, TaskCategory } from '@/types/learning';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { useToggleTask } from '../hooks/use-learning-plan';

const CATEGORY_STYLE: Record<TaskCategory, string> = {
  study: 'bg-chart-1/15 text-chart-1',
  practice: 'bg-chart-3/15 text-chart-3',
  mock: 'bg-chart-5/15 text-chart-5',
  review: 'bg-chart-4/15 text-chart-4',
};

export function TaskItem({ task }: { task: LearningTask }) {
  const toggle = useToggleTask();

  return (
    <li className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-accent/50">
      <span className="pt-0.5">
        <Checkbox
          id={task.id}
          checked={task.done}
          onChange={(e) =>
            toggle.mutate({ taskId: task.id, done: e.target.checked })
          }
        />
      </span>
      <div className="min-w-0 flex-1">
        <label
          htmlFor={task.id}
          className={cn(
            'cursor-pointer text-sm font-medium',
            task.done && 'text-muted-foreground line-through',
          )}
        >
          {task.title}
        </label>
        <p
          className={cn(
            'mt-0.5 text-sm text-muted-foreground',
            task.done && 'line-through',
          )}
        >
          {task.description}
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <span
            className={cn(
              'rounded px-1.5 py-0.5 text-[11px] font-medium capitalize',
              CATEGORY_STYLE[task.category],
            )}
          >
            {task.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" aria-hidden />
            {task.estimatedMinutes} min
          </span>
        </div>
      </div>
    </li>
  );
}
