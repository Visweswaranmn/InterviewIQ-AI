import { Link } from 'react-router-dom';
import { ListChecks } from 'lucide-react';
import type { LearningTask } from '@/types/learning';
import { ROUTES } from '@/constants/routes';
import { TaskItem } from '@/features/learning/components/task-item';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';

export function UpcomingTasksCard({
  tasks,
  hasPlan,
}: {
  tasks: LearningTask[];
  hasPlan: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ListChecks className="size-4 text-muted-foreground" aria-hidden />
          Upcoming practice goals
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!hasPlan ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Generate a learning plan to see your next tasks here.
            </p>
            <Link to={ROUTES.learningPlan} className={buttonVariants({ size: 'sm' })}>
              Build a plan
            </Link>
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            All caught up — every task in your plan is complete.
          </p>
        ) : (
          <ul>
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
