import type { LearningTask, WeeklyGoal } from '@/types/learning';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TaskItem } from './task-item';

interface WeeklySectionProps {
  goal: WeeklyGoal;
  tasks: LearningTask[];
}

/** One week of the plan: its goal, topics, and day-by-day tasks. */
export function WeeklySection({ goal, tasks }: WeeklySectionProps) {
  const done = tasks.filter((t) => t.done).length;

  // Group tasks by day so the week reads as a daily schedule.
  const days = Array.from(new Set(tasks.map((t) => t.day))).sort((a, b) => a - b);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">Week {goal.week}</CardTitle>
          <Badge variant={done === tasks.length ? 'success' : 'secondary'}>
            {done}/{tasks.length} done
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{goal.goal}</p>
        {goal.topics.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {goal.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {days.map((day) => (
          <div key={day}>
            <p className="mb-1 px-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Day {day}
            </p>
            <ul>
              {tasks
                .filter((t) => t.day === day)
                .map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
