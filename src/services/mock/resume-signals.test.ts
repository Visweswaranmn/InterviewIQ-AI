import { describe, expect, it } from 'vitest';
import {
  detectSections,
  detectSkills,
  extractKeywords,
  extractYears,
} from './resume-signals';

describe('resume-signals', () => {
  it('detects known skills case-insensitively', () => {
    const skills = detectSkills('Experienced in react, TYPESCRIPT and aws.');
    expect(skills).toEqual(expect.arrayContaining(['React', 'TypeScript', 'AWS']));
  });

  it('detects sections from headings', () => {
    const sections = detectSections('Summary\n...\nExperience\n...\nEducation');
    expect(sections).toEqual(expect.arrayContaining(['summary', 'experience', 'education']));
  });

  it('extracts a stated years-of-experience figure', () => {
    expect(extractYears('8+ years of experience')).toBe(8);
    expect(extractYears('no numbers here')).toBeUndefined();
  });

  it('pulls skills and frequent tokens as keywords from a job description', () => {
    const jd =
      'We need a React engineer. React experience required. Kubernetes and Kubernetes deployment skills.';
    const keywords = extractKeywords(jd);
    expect(keywords).toEqual(expect.arrayContaining(['React', 'Kubernetes']));
  });
});
