import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { InterviewFeedback } from '@/types/feedback';
import { FeedbackReport } from './feedback-report';

const dim = (score: number, assessment: string) => ({
  score,
  assessment,
  suggestions: ['Do the thing better.'],
});

const feedback: InterviewFeedback = {
  id: 'fb_1',
  sessionId: 'int_1',
  createdAt: '2026-07-01T00:00:00Z',
  generatedBy: 'mock',
  overallScore: 72,
  summary: 'A solid performance with room to grow.',
  dimensions: {
    confidence: dim(80, 'Confident throughout.'),
    communication: dim(70, 'Clear communication.'),
    technicalAccuracy: dim(65, 'Some technical depth.'),
    grammar: dim(85, 'Clean phrasing.'),
    clarity: dim(68, 'Mostly clear.'),
    completeness: dim(60, 'A few thin answers.'),
    professionalism: dim(78, 'Professional tone.'),
  },
  improvementPlan: [
    { title: 'Improve completeness', detail: 'Finish answers.', priority: 'high' },
  ],
};

describe('FeedbackReport', () => {
  it('renders the overall score and summary', () => {
    render(<FeedbackReport feedback={feedback} />);
    expect(screen.getByLabelText('Score 72 out of 100')).toBeInTheDocument();
    expect(
      screen.getByText('A solid performance with room to grow.'),
    ).toBeInTheDocument();
  });

  it('renders all seven dimensions with their assessments', () => {
    render(<FeedbackReport feedback={feedback} />);
    expect(screen.getByText('Confidence')).toBeInTheDocument();
    expect(screen.getByText('Technical Accuracy')).toBeInTheDocument();
    expect(screen.getByText('Professionalism')).toBeInTheDocument();
    expect(screen.getByText('Confident throughout.')).toBeInTheDocument();
  });

  it('renders the improvement plan', () => {
    render(<FeedbackReport feedback={feedback} />);
    expect(screen.getByText('Improve completeness')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  it('labels mock-generated feedback as a sample', () => {
    render(<FeedbackReport feedback={feedback} />);
    expect(screen.getByText('Sample result')).toBeInTheDocument();
  });
});
