import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { InterviewQuestion } from '@/types/question';
import { QuestionCard } from './question-card';

const question: InterviewQuestion = {
  id: 'q1',
  category: 'behavioral',
  difficulty: 'medium',
  question: 'Tell me about a time you resolved a conflict.',
  hint: 'Use the STAR method.',
};

describe('QuestionCard', () => {
  it('renders the question with category and difficulty', () => {
    render(
      <QuestionCard question={question} isBookmarked={false} onToggleBookmark={vi.fn()} />,
    );
    expect(screen.getByText(question.question)).toBeInTheDocument();
    expect(screen.getByText('Behavioral')).toBeInTheDocument();
    expect(screen.getByText('medium')).toBeInTheDocument();
  });

  it('reveals answer guidance on demand', async () => {
    render(
      <QuestionCard question={question} isBookmarked={false} onToggleBookmark={vi.fn()} />,
    );
    expect(screen.queryByText('Use the STAR method.')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /answer guidance/i }));
    expect(screen.getByText('Use the STAR method.')).toBeInTheDocument();
  });

  it('toggles the bookmark', async () => {
    const onToggle = vi.fn();
    render(
      <QuestionCard question={question} isBookmarked={false} onToggleBookmark={onToggle} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Bookmark question' }));
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('reflects the bookmarked state', () => {
    render(
      <QuestionCard question={question} isBookmarked onToggleBookmark={vi.fn()} />,
    );
    expect(
      screen.getByRole('button', { name: 'Remove bookmark' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
