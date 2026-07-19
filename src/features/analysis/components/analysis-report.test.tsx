import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ResumeAnalysis } from '@/types/analysis';
import { AnalysisReport } from './analysis-report';

const analysis: ResumeAnalysis = {
  id: 'anl_1',
  resumeId: 'res_1',
  versionId: 'rev_1',
  createdAt: '2026-07-01T00:00:00Z',
  generatedBy: 'mock',
  overallScore: 82,
  summary: 'A strong resume with minor tweaks left.',
  atsCompatibility: { score: 78, notes: 'Well-structured for ATS.' },
  strengths: ['Quantified achievements'],
  weaknesses: ['No summary section'],
  keywords: { present: ['React', 'TypeScript'], missing: ['GraphQL'] },
  grammarIssues: [{ text: 'responsible for', suggestion: 'Use an action verb.' }],
  formattingSuggestions: ['Use bullet points.'],
  recommendations: [
    { title: 'Quantify your impact', detail: 'Add metrics.', priority: 'high' },
  ],
  extractedInfo: {
    name: 'Jane Doe',
    title: 'Engineer',
    yearsExperience: 8,
    skills: ['React'],
    links: [],
  },
};

describe('AnalysisReport', () => {
  it('renders the overall and ATS scores', () => {
    render(<AnalysisReport analysis={analysis} />);
    expect(screen.getByLabelText('Score 82 out of 100')).toBeInTheDocument();
    expect(screen.getByLabelText('Score 78 out of 100')).toBeInTheDocument();
  });

  it('renders strengths, weaknesses, and recommendations', () => {
    render(<AnalysisReport analysis={analysis} />);
    expect(screen.getByText('Quantified achievements')).toBeInTheDocument();
    expect(screen.getByText('No summary section')).toBeInTheDocument();
    expect(screen.getByText('Quantify your impact')).toBeInTheDocument();
  });

  it('shows present and missing keywords and extracted info', () => {
    render(<AnalysisReport analysis={analysis} />);
    // "React" appears both as a detected keyword and an extracted skill.
    expect(screen.getAllByText('React').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('GraphQL')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
  });

  it('labels a mock-generated analysis as a sample', () => {
    render(<AnalysisReport analysis={analysis} />);
    expect(screen.getByText('Sample analysis')).toBeInTheDocument();
  });
});
