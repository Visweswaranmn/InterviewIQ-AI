import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, RotateCcw } from 'lucide-react';
import type { QuestionCategory } from '@/types/question';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/container';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/layout/page-header';
import { categoryLabel } from '../constants';
import { QuestionCard } from '../components/question-card';
import { useBookmarks, useRemoveBookmark } from '../hooks/use-bookmarks';

export function SavedQuestionsPage() {
  const { data: bookmarks, isLoading, isError, refetch } = useBookmarks();
  const removeBookmark = useRemoveBookmark();
  const [filter, setFilter] = useState<QuestionCategory | 'all'>('all');

  const categories = useMemo(
    () => Array.from(new Set((bookmarks ?? []).map((b) => b.category))),
    [bookmarks],
  );
  const visible =
    filter === 'all'
      ? (bookmarks ?? [])
      : (bookmarks ?? []).filter((b) => b.category === filter);

  return (
    <>
      <title>Saved questions · InterviewIQ AI</title>

      <PageHeader
        title="Saved Questions"
        description="Your bookmarked questions, ready to practice."
        actions={
          <Link to={ROUTES.questions} className={buttonVariants({ variant: 'outline' })}>
            <ArrowLeft aria-hidden />
            Generator
          </Link>
        }
      />

      <Container className="space-y-6 py-8">
        {isLoading ? (
          <SavedSkeleton />
        ) : isError ? (
          <LoadError onRetry={() => refetch()} />
        ) : (bookmarks?.length ?? 0) === 0 ? (
          <EmptyState />
        ) : (
          <>
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
                  All
                </FilterChip>
                {categories.map((cat) => (
                  <FilterChip
                    key={cat}
                    active={filter === cat}
                    onClick={() => setFilter(cat)}
                  >
                    {categoryLabel(cat)}
                  </FilterChip>
                ))}
              </div>
            )}
            <div className="grid gap-4">
              {visible.map((bookmark) => (
                <QuestionCard
                  key={bookmark.id}
                  question={bookmark}
                  isBookmarked
                  onToggleBookmark={() => removeBookmark.mutate(bookmark.id)}
                />
              ))}
            </div>
          </>
        )}
      </Container>
    </>
  );
}

function EmptyState() {
  return (
    <Card className="flex flex-col items-center gap-4 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Bookmark className="size-8" aria-hidden />
      </span>
      <div className="max-w-sm space-y-1.5">
        <h2 className="text-lg font-semibold">No saved questions yet</h2>
        <p className="text-sm text-muted-foreground">
          Bookmark questions from the generator to build a personal practice set.
        </p>
      </div>
      <Link to={ROUTES.questions} className={buttonVariants()}>
        Generate questions
      </Link>
    </Card>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-muted-foreground">
        We couldn't load your saved questions. Please try again.
      </p>
      <Button variant="outline" onClick={onRetry}>
        <RotateCcw aria-hidden />
        Retry
      </Button>
    </Card>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}

function SavedSkeleton() {
  return (
    <div className="grid gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="space-y-3 p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
        </Card>
      ))}
    </div>
  );
}
