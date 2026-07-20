import { describe, expect, it } from 'vitest';
import { scoreAtsHeuristic } from './heuristic';
import { atsContentSchema } from './schema';

const RESUME = `Jane Doe
Senior Frontend Engineer
jane@example.com

Summary
Frontend engineer with 6 years of experience.

Experience
- Built React apps in TypeScript. Reduced load time by 30%.

Skills
JavaScript, TypeScript, React, Node.js

Education
B.S. in Computer Science`;

const JOB = `Senior React Engineer
We need 5+ years building React and TypeScript apps.
Experience with AWS and Docker required. Kubernetes a plus.`;

describe('scoreAtsHeuristic', () => {
  it('returns schema-valid content with and without a job description', () => {
    expect(() => atsContentSchema.parse(scoreAtsHeuristic(RESUME))).not.toThrow();
    expect(() =>
      atsContentSchema.parse(scoreAtsHeuristic(RESUME, JOB)),
    ).not.toThrow();
  });

  it('is deterministic apart from generated checklist ids', () => {
    const a = scoreAtsHeuristic(RESUME, JOB);
    const b = scoreAtsHeuristic(RESUME, JOB);
    expect(a.overallScore).toBe(b.overallScore);
    expect(a.dimensions).toEqual(b.dimensions);
  });

  it('matches resume skills against the job description', () => {
    const { dimensions } = scoreAtsHeuristic(RESUME, JOB);
    expect(dimensions.skillsMatch.matched).toEqual(
      expect.arrayContaining(['React', 'TypeScript']),
    );
    // AWS/Docker/Kubernetes are required by the JD but absent from the resume.
    expect(dimensions.skillsMatch.missing).toEqual(
      expect.arrayContaining(['AWS', 'Docker']),
    );
  });

  it('extracts the job title and flags a job-targeted score', () => {
    const withJob = scoreAtsHeuristic(RESUME, JOB);
    expect(withJob.jobTitle).toBe('Senior React Engineer');
    expect(withJob.summary).toMatch(/job description/i);
  });

  it('generates a non-empty improvement checklist', () => {
    const { checklist } = scoreAtsHeuristic(RESUME, JOB);
    expect(checklist.length).toBeGreaterThan(0);
    expect(checklist.every((item) => item.done === false)).toBe(true);
  });

  it('handles unreadable resumes gracefully', () => {
    const empty = scoreAtsHeuristic('');
    expect(empty.overallScore).toBeLessThan(40);
    expect(empty.summary.toLowerCase()).toContain("couldn't read");
  });
});
