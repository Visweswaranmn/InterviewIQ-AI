import { describe, expect, it } from 'vitest';
import type { QuestionConfig } from '@/types/question';
import { generateQuestionsHeuristic } from './heuristic';
import { questionSetSchema } from './schema';

const config: QuestionConfig = {
  role: 'Senior Frontend Engineer',
  experienceLevel: 'senior',
  skills: ['React'],
  companyType: 'startup',
  difficulty: 'hard',
  categories: ['behavioral', 'technical'],
  count: 6,
};

/** Compare questions ignoring their random ids. */
const withoutIds = (set: ReturnType<typeof generateQuestionsHeuristic>) =>
  set.questions.map(({ id: _id, ...rest }) => rest);

describe('generateQuestionsHeuristic', () => {
  it('returns schema-valid output', () => {
    expect(() =>
      questionSetSchema.parse(generateQuestionsHeuristic(config, 1)),
    ).not.toThrow();
  });

  it('generates the requested count', () => {
    expect(generateQuestionsHeuristic(config, 1).questions).toHaveLength(6);
  });

  it('only uses the requested categories and difficulty', () => {
    const { questions } = generateQuestionsHeuristic(config, 1);
    expect(questions.every((q) => config.categories.includes(q.category))).toBe(true);
    expect(questions.every((q) => q.difficulty === 'hard')).toBe(true);
  });

  it('is deterministic for a fixed seed (ignoring ids)', () => {
    expect(withoutIds(generateQuestionsHeuristic(config, 42))).toEqual(
      withoutIds(generateQuestionsHeuristic(config, 42)),
    );
  });

  it('produces different questions for different seeds', () => {
    const a = withoutIds(generateQuestionsHeuristic(config, 1));
    const b = withoutIds(generateQuestionsHeuristic(config, 2));
    expect(a).not.toEqual(b);
  });

  it('weaves provided skills into technical questions', () => {
    const { questions } = generateQuestionsHeuristic(config, 1);
    const technical = questions.filter((q) => q.category === 'technical');
    expect(technical.some((q) => q.question.includes('React'))).toBe(true);
  });

  it('falls back to a default category when none are selected', () => {
    const { questions } = generateQuestionsHeuristic(
      { ...config, categories: [] },
      1,
    );
    expect(questions.every((q) => q.category === 'behavioral')).toBe(true);
  });
});
