import { describe, expect, it } from 'vitest';
import { analyzeResumeHeuristic } from './heuristic';
import { analysisContentSchema } from './schema';

const STRONG_RESUME = `Jane Doe
Senior Frontend Engineer
jane@example.com | +1 555 123 4567 | github.com/jane

Summary
Frontend engineer with 8 years of experience building React applications.

Experience
- Led a team that increased conversion by 35% and reduced load time by 40%.
- Built a design system in TypeScript used across 12 products.
- Architected CI/CD pipelines with Docker and AWS.

Skills
JavaScript, TypeScript, React, Node.js, AWS, Docker, GraphQL

Education
B.S. in Computer Science`;

const WEAK_RESUME =
  'I am responsible for various tasks. I worked on stuff. Team player and hard worker.';

describe('analyzeResumeHeuristic', () => {
  it('always returns schema-valid content', () => {
    expect(() =>
      analysisContentSchema.parse(analyzeResumeHeuristic(STRONG_RESUME)),
    ).not.toThrow();
  });

  it('is deterministic for the same input', () => {
    expect(analyzeResumeHeuristic(STRONG_RESUME)).toEqual(
      analyzeResumeHeuristic(STRONG_RESUME),
    );
  });

  it('scores a strong resume higher than a weak one', () => {
    const strong = analyzeResumeHeuristic(STRONG_RESUME);
    const weak = analyzeResumeHeuristic(WEAK_RESUME);
    expect(strong.overallScore).toBeGreaterThan(weak.overallScore);
    expect(strong.overallScore).toBeGreaterThanOrEqual(70);
  });

  it('extracts structured information', () => {
    const { extractedInfo } = analyzeResumeHeuristic(STRONG_RESUME);
    expect(extractedInfo.name).toBe('Jane Doe');
    expect(extractedInfo.yearsExperience).toBe(8);
    expect(extractedInfo.email).toBe('jane@example.com');
    expect(extractedInfo.skills).toEqual(
      expect.arrayContaining(['TypeScript', 'React', 'AWS']),
    );
  });

  it('flags weak phrasing and first-person pronouns', () => {
    const weak = analyzeResumeHeuristic(WEAK_RESUME);
    const grammarText = weak.grammarIssues.map((g) => g.text).join(' ');
    expect(grammarText.toLowerCase()).toContain('first-person');
    expect(
      weak.weaknesses.some((w) => /filler|first-person/i.test(w)),
    ).toBe(true);
  });

  it('handles unreadable (empty) resumes gracefully', () => {
    const empty = analyzeResumeHeuristic('');
    expect(empty.overallScore).toBe(0);
    expect(empty.summary.toLowerCase()).toContain("couldn't read");
  });
});
