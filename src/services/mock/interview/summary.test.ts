import { describe, expect, it } from 'vitest';
import type { ChatMessage, InterviewConfig } from '@/types/interview';
import { interviewSummaryHeuristic, interviewSummarySchema } from './summary';

const config: InterviewConfig = {
  role: 'Backend Engineer',
  experienceLevel: 'senior',
  focus: ['technical'],
  questionCount: 2,
};

let counter = 0;
function msg(role: ChatMessage['role'], content: string): ChatMessage {
  counter += 1;
  return { id: `m${counter}`, role, content, at: new Date().toISOString() };
}

const detailed =
  'I led a migration to a microservices architecture that reduced latency by 40% and improved deploy frequency. I coordinated three teams and set up CI/CD pipelines.';

describe('interviewSummaryHeuristic', () => {
  it('returns schema-valid content', () => {
    const summary = interviewSummaryHeuristic(config, [
      msg('interviewer', 'Q1'),
      msg('candidate', detailed),
    ]);
    expect(() => interviewSummarySchema.parse(summary)).not.toThrow();
  });

  it('scores detailed answers higher than terse ones', () => {
    const strong = interviewSummaryHeuristic(config, [
      msg('candidate', detailed),
      msg('candidate', detailed),
    ]);
    const weak = interviewSummaryHeuristic(config, [
      msg('candidate', 'Yes.'),
      msg('candidate', 'No.'),
    ]);
    expect(strong.overallScore).toBeGreaterThan(weak.overallScore);
  });

  it('handles a session with no answers', () => {
    const summary = interviewSummaryHeuristic(config, [msg('interviewer', 'Q1')]);
    expect(summary.overallScore).toBe(0);
    expect(summary.improvements.length).toBeGreaterThan(0);
  });
});
