import { describe, expect, it } from 'vitest';
import type { ChatMessage, InterviewConfig } from '@/types/interview';
import { FEEDBACK_DIMENSION_META } from '@/types/feedback';
import { feedbackHeuristic } from './heuristic';
import { feedbackContentSchema } from './schema';

const config: InterviewConfig = {
  role: 'Backend Engineer',
  experienceLevel: 'senior',
  focus: ['technical', 'behavioral'],
  questionCount: 2,
};

let counter = 0;
function msg(role: ChatMessage['role'], content: string): ChatMessage {
  counter += 1;
  return { id: `m${counter}`, role, content, at: new Date().toISOString() };
}

const strong =
  'I led the migration to microservices using Docker and Kubernetes. First, I profiled the system, then reduced latency by 40% and improved deploy frequency. As a result, the team shipped faster.';
const weak = 'Um, I think maybe I did some stuff. Like, you know, kind of.';

describe('feedbackHeuristic', () => {
  it('returns schema-valid content with all seven dimensions', () => {
    const feedback = feedbackHeuristic(config, [
      msg('candidate', strong),
      msg('candidate', strong),
    ]);
    expect(() => feedbackContentSchema.parse(feedback)).not.toThrow();
    for (const { key } of FEEDBACK_DIMENSION_META) {
      expect(feedback.dimensions[key].score).toBeGreaterThanOrEqual(0);
    }
  });

  it('is deterministic for the same transcript', () => {
    const a = feedbackHeuristic(config, [msg('candidate', strong)]);
    const b = feedbackHeuristic(config, [msg('candidate', strong)]);
    expect(a).toEqual(b);
  });

  it('scores strong answers higher than filler-heavy ones', () => {
    const good = feedbackHeuristic(config, [
      msg('candidate', strong),
      msg('candidate', strong),
    ]);
    const bad = feedbackHeuristic(config, [
      msg('candidate', weak),
      msg('candidate', weak),
    ]);
    expect(good.overallScore).toBeGreaterThan(bad.overallScore);
    // Filler words should hurt grammar specifically.
    expect(good.dimensions.grammar.score).toBeGreaterThan(
      bad.dimensions.grammar.score,
    );
  });

  it('produces an improvement plan prioritizing weak areas', () => {
    const feedback = feedbackHeuristic(config, [msg('candidate', weak)]);
    expect(feedback.improvementPlan.length).toBeGreaterThan(0);
    expect(feedback.improvementPlan[0]?.priority).toBe('high');
  });

  it('handles a transcript with no answers', () => {
    const feedback = feedbackHeuristic(config, [msg('interviewer', 'Q1')]);
    expect(feedback.summary.toLowerCase()).toContain('no answers');
  });
});
