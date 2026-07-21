import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { LearningTask } from '@/types/learning';
import { renderWithProviders } from '@/test/utils';

const mutate = vi.fn();
vi.mock('../hooks/use-learning-plan', () => ({
  useToggleTask: () => ({ mutate }),
}));

import { TaskItem } from './task-item';

const task: LearningTask = {
  id: 'task_1',
  day: 1,
  title: 'Study: System design',
  description: 'Read the core concepts.',
  category: 'study',
  estimatedMinutes: 30,
  done: false,
};

describe('TaskItem', () => {
  it('renders the task title, description, category, and duration', () => {
    renderWithProviders(<TaskItem task={task} />);
    expect(screen.getByText('Study: System design')).toBeInTheDocument();
    expect(screen.getByText('Read the core concepts.')).toBeInTheDocument();
    expect(screen.getByText('study')).toBeInTheDocument();
    expect(screen.getByText('30 min')).toBeInTheDocument();
  });

  it('reflects the done state with strikethrough styling', () => {
    renderWithProviders(<TaskItem task={{ ...task, done: true }} />);
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.getByText('Study: System design')).toHaveClass('line-through');
  });

  it('triggers the toggle mutation with the task id and new state', async () => {
    renderWithProviders(<TaskItem task={task} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(mutate).toHaveBeenCalledWith({ taskId: task.id, done: true });
  });
});
