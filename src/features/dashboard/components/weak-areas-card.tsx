import { Link } from 'react-router-dom';
import { Target } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function WeakAreasCard({ areas }: { areas: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Target className="size-4 text-muted-foreground" aria-hidden />
          Weak areas to target
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {areas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Complete a mock interview to surface areas worth focusing on.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {areas.map((area) => (
              <span
                key={area}
                className="rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"
              >
                {area}
              </span>
            ))}
          </div>
        )}
        <Link
          to={ROUTES.learningPlan}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          View learning plan
        </Link>
      </CardContent>
    </Card>
  );
}
