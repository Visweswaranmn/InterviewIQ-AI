import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, RefreshCw } from 'lucide-react';
import type {
  InterviewQuestion,
  QuestionCategory,
  QuestionConfig,
  QuestionSet,
} from '@/types/question';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/container';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/layout/page-header';
import { GeneratedByBadge } from '@/components/ai/generated-by-badge';
import { toast } from '@/store/toast-store';
import { categoryLabel } from '../constants';
import { QuestionConfigForm } from '../components/question-config-form';
import { QuestionCard } from '../components/question-card';
import { useGenerateQuestions } from '../hooks/use-question-generator';
import {
  useAddBookmark,
  useBookmarkedIds,
  useBookmarks,
  useRemoveBookmark,
} from '../hooks/use-bookmarks';

export function QuestionsPage() {
  const generate = useGenerateQuestions();
  const [set, setSet] = useState<QuestionSet | null>(null);

  const handleGenerate = (config: QuestionConfig) => {
    generate.mutate(config, {
      onSuccess: (result) => setSet(result),
      onError: (error) =>
        toast.error('Generation failed', { description: getErrorMessage(error) }),
    });
  };

  return (
    <>
      <title>Interview questions · InterviewIQ AI</title>

      <PageHeader
        title="Interview Questions"
        description="Generate tailored questions and bookmark the ones worth practicing."
        actions={<SavedLink />}
      />

      <Container className="space-y-6 py-8">
        <QuestionConfigForm
          onGenerate={handleGenerate}
          isGenerating={generate.isPending}
        />

        {generate.isPending && !set ? (
          <QuestionsSkeleton />
        ) : set ? (
          <Results
            set={set}
            onRegenerate={() => handleGenerate(set.config)}
            isRegenerating={generate.isPending}
          />
        ) : null}
      </Container>
    </>
  );
}

function SavedLink() {
  const { data } = useBookmarks();
  const count = data?.length ?? 0;
  return (
    <Link to={ROUTES.savedQuestions} className={buttonVariants({ variant: 'outline' })}>
      <Bookmark aria-hidden />
      Saved
      {count > 0 && (
        <span className="ml-1 rounded-full bg-primary/10 px-1.5 text-xs font-semibold text-primary">
          {count}
        </span>
      )}
    </Link>
  );
}

function Results({
  set,
  onRegenerate,
  isRegenerating,
}: {
  set: QuestionSet;
  onRegenerate: () => void;
  isRegenerating: boolean;
}) {
  const [filter, setFilter] = useState<QuestionCategory | 'all'>('all');
  const bookmarkedIds = useBookmarkedIds();
  const addBookmark = useAddBookmark();
  const removeBookmark = useRemoveBookmark();

  const categories = useMemo(
    () => Array.from(new Set(set.questions.map((q) => q.category))),
    [set.questions],
  );
  const visible =
    filter === 'all'
      ? set.questions
      : set.questions.filter((q) => q.category === filter);

  const toggleBookmark = (question: InterviewQuestion) => {
    if (bookmarkedIds.has(question.id)) {
      removeBookmark.mutate(question.id);
    } else {
      addBookmark.mutate({ question, role: set.config.role });
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">
            {set.questions.length} questions
          </h2>
          <GeneratedByBadge by={set.generatedBy} />
        </div>
        <Button variant="outline" onClick={onRegenerate} isLoading={isRegenerating}>
          <RefreshCw aria-hidden />
          Regenerate
        </Button>
      </div>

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
        {visible.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            isBookmarked={bookmarkedIds.has(question.id)}
            onToggleBookmark={() => toggleBookmark(question)}
          />
        ))}
      </div>
    </section>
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

function QuestionsSkeleton() {
  return (
    <div className="grid gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="space-y-3 p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </Card>
      ))}
    </div>
  );
}
