import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import type { AtsScore } from '@/types/ats';
import { renderWithProviders } from '@/test/utils';
import { AtsScoreReport } from './ats-score-report';

const score: AtsScore = {
  id: 'ats_1',
  resumeId: 'res_1',
  versionId: 'rev_1',
  createdAt: '2026-07-01T00:00:00Z',
  generatedBy: 'mock',
  hasJobDescription: true,
  overallScore: 74,
  summary: 'Solid match against the target role.',
  jobTitle: 'Senior React Engineer',
  dimensions: {
    keywordMatch: { score: 80, detail: '8/10 keywords.', matched: ['React'], missing: ['AWS'] },
    skillsMatch: { score: 70, detail: '7/10 skills.', matched: ['TypeScript'], missing: ['Docker'] },
    experienceMatch: { score: 90, detail: '6 vs 5 years.' },
    formatting: { score: 65, detail: 'Add bullets.' },
    education: { score: 100, detail: 'Matches.' },
  },
  checklist: [
    { id: 'c1', label: 'Add AWS to your skills', priority: 'high', done: false },
    { id: 'c2', label: 'Quantify achievements', priority: 'medium', done: true },
  ],
};

describe('AtsScoreReport', () => {
  it('renders the overall score and job title', () => {
    renderWithProviders(<AtsScoreReport score={score} />);
    expect(screen.getByLabelText('Score 74 out of 100')).toBeInTheDocument();
    expect(screen.getByText('Senior React Engineer')).toBeInTheDocument();
  });

  it('renders every scored dimension', () => {
    renderWithProviders(<AtsScoreReport score={score} />);
    expect(screen.getByText('Keyword Match')).toBeInTheDocument();
    expect(screen.getByText('Skills Match')).toBeInTheDocument();
    expect(screen.getByText('Experience Match')).toBeInTheDocument();
    expect(screen.getByText('Formatting')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
  });

  it('renders matched and missing keywords/skills', () => {
    renderWithProviders(<AtsScoreReport score={score} />);
    expect(screen.getByText('AWS')).toBeInTheDocument();
    expect(screen.getByText('Docker')).toBeInTheDocument();
  });

  it('renders the checklist with completion progress', () => {
    renderWithProviders(<AtsScoreReport score={score} />);
    expect(screen.getByText('Add AWS to your skills')).toBeInTheDocument();
    expect(screen.getByText('1/2')).toBeInTheDocument();
    const progress = screen.getByRole('progressbar', {
      name: /checklist completion/i,
    });
    expect(progress).toHaveAttribute('aria-valuenow', '50');
  });
});
