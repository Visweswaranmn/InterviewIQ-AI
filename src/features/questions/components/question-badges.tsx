import type { Difficulty, QuestionCategory } from '@/types/question';
import { cn } from '@/lib/utils';
import { categoryLabel } from '../constants';

const CATEGORY_STYLE: Record<QuestionCategory, string> = {
  behavioral: 'bg-chart-1/15 text-chart-1',
  technical: 'bg-chart-2/15 text-chart-2',
  situational: 'bg-chart-4/15 text-chart-4',
  coding: 'bg-chart-3/15 text-chart-3',
  leadership: 'bg-chart-5/15 text-chart-5',
};

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  easy: 'bg-success/12 text-success',
  medium: 'bg-warning/15 text-warning',
  hard: 'bg-destructive/12 text-destructive',
};

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category: QuestionCategory }) {
  return <Pill className={CATEGORY_STYLE[category]}>{categoryLabel(category)}</Pill>;
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <Pill className={DIFFICULTY_STYLE[difficulty]}>{difficulty}</Pill>;
}
