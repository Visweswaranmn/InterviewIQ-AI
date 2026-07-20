import { useState } from 'react';
import { Bookmark, BookmarkCheck, Lightbulb } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { InterviewQuestion } from '@/types/question';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CategoryBadge, DifficultyBadge } from './question-badges';

interface QuestionCardProps {
  question: InterviewQuestion;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  /** Disable the bookmark control while a request is in flight. */
  bookmarkDisabled?: boolean;
}

export function QuestionCard({
  question,
  isBookmarked,
  onToggleBookmark,
  bookmarkDisabled,
}: QuestionCardProps) {
  const [showHint, setShowHint] = useState(false);

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={question.category} />
          <DifficultyBadge difficulty={question.difficulty} />
        </div>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'size-8 shrink-0',
            isBookmarked && 'text-primary hover:text-primary',
          )}
          onClick={onToggleBookmark}
          disabled={bookmarkDisabled}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
          title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
        >
          {isBookmarked ? (
            <BookmarkCheck className="fill-current" />
          ) : (
            <Bookmark />
          )}
        </Button>
      </div>

      <p className="mt-3 text-[15px] font-medium leading-relaxed">
        {question.question}
      </p>

      <button
        type="button"
        onClick={() => setShowHint((v) => !v)}
        aria-expanded={showHint}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
      >
        <Lightbulb className="size-3.5" aria-hidden />
        {showHint ? 'Hide answer guidance' : 'Show answer guidance'}
      </button>

      <AnimatePresence initial={false}>
        {showHint && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="mt-2 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
              {question.hint}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
