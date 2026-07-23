import { clamp, createId } from '@/lib/utils';
import type {
  AtsChecklistItem,
  AtsContent,
  AtsDimension,
} from '@/types/ats';
import {
  DEGREE_RE,
  detectSections,
  detectSkills,
  detectTerms,
  EMAIL_RE,
  extractKeywords,
  extractYears,
  PHONE_RE,
} from '../resume-signals';

// Used when the caller doesn't give us a job description to match against.
const GENERIC_KEYWORDS = [
  'TypeScript', 'React', 'AWS', 'Docker', 'CI/CD', 'testing', 'Agile',
  'GraphQL', 'REST', 'SQL', 'leadership', 'communication',
];

const pct = (part: number, total: number) =>
  total === 0 ? 0 : Math.round((part / total) * 100);

// How many of the target keywords made it into the resume.
function scoreKeywords(text: string, jd: string | undefined): AtsDimension {
  const targets = jd ? extractKeywords(jd) : GENERIC_KEYWORDS;
  const matched = targets.filter((k) => detectTerms(text, [k]).length > 0);
  const missing = targets.filter((k) => detectTerms(text, [k]).length === 0);
  const score = jd
    ? pct(matched.length, targets.length)
    : clamp(matched.length * 12, 0, 100);
  return {
    score,
    detail: jd
      ? `Your resume includes ${matched.length} of ${targets.length} keywords from the job description.`
      : `Detected ${matched.length} in-demand keywords. Paste a job description for a targeted match.`,
    matched: matched.slice(0, 12),
    missing: missing.slice(0, 8),
  };
}

// Overlap between the skills asked for and the skills on the resume.
function scoreSkills(text: string, jd: string | undefined): AtsDimension {
  const resumeSkills = detectSkills(text);
  const target = jd ? detectSkills(jd) : detectSkills(GENERIC_KEYWORDS.join(' '));
  const matched = target.filter((s) => resumeSkills.includes(s));
  const missing = target.filter((s) => !resumeSkills.includes(s));
  const score =
    target.length > 0
      ? pct(matched.length, target.length)
      : clamp(resumeSkills.length * 12, 0, 100);
  return {
    score,
    detail:
      target.length > 0
        ? `${matched.length} of ${target.length} required skills are present.`
        : `Lists ${resumeSkills.length} recognizable skills.`,
    matched,
    missing: missing.slice(0, 8),
  };
}

function scoreExperience(text: string, jd: string | undefined): AtsDimension {
  const resumeYears = extractYears(text);
  const requiredYears = jd ? extractYears(jd) : undefined;
  const hasExperienceSection = detectSections(text).includes('experience');

  let score: number;
  let detail: string;
  if (requiredYears !== undefined && resumeYears !== undefined) {
    score = resumeYears >= requiredYears ? 100 : pct(resumeYears, requiredYears);
    detail = `Resume shows ${resumeYears} years vs. ${requiredYears}+ required.`;
  } else if (resumeYears !== undefined) {
    score = clamp(60 + resumeYears * 4, 0, 100);
    detail = `Resume states ${resumeYears} years of experience.`;
  } else {
    score = hasExperienceSection ? 65 : 40;
    detail = hasExperienceSection
      ? 'Experience section present, but no explicit years stated.'
      : 'No clear experience section or years detected.';
  }
  return { score, detail };
}

function scoreFormatting(text: string): AtsDimension {
  const sections = detectSections(text);
  const bulletCount = (text.match(/^[\s]*[•\-*]/gm) ?? []).length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hasContact = EMAIL_RE.test(text) || PHONE_RE.test(text);

  let score = 45;
  score += sections.length * 8;
  if (bulletCount >= 3) score += 12;
  if (hasContact) score += 10;
  if (wordCount >= 300 && wordCount <= 900) score += 8;
  if (wordCount === 0) score = 10;
  score = Math.round(clamp(score, 0, 100));

  return {
    score,
    detail:
      score >= 75
        ? 'Clean structure with standard sections — parses well.'
        : 'Add standard headings and bullet points to improve parsing.',
  };
}

function scoreEducation(text: string, jd: string | undefined): AtsDimension {
  const resumeHasDegree = DEGREE_RE.test(text);
  const jdRequiresDegree = jd ? DEGREE_RE.test(jd) : false;

  let score: number;
  let detail: string;
  if (jdRequiresDegree) {
    score = resumeHasDegree ? 100 : 45;
    detail = resumeHasDegree
      ? 'Education matches the role requirement.'
      : 'The role mentions a degree, but none was detected on your resume.';
  } else {
    score = resumeHasDegree ? 85 : 70;
    detail = resumeHasDegree
      ? 'Education section detected.'
      : 'No formal degree detected; fine if the role does not require one.';
  }
  return { score, detail };
}

function buildChecklist(
  dims: AtsContent['dimensions'],
  text: string,
): AtsChecklistItem[] {
  const items: Omit<AtsChecklistItem, 'id' | 'done'>[] = [];

  const missingKeywords = dims.keywordMatch.missing ?? [];
  if (missingKeywords.length > 0) {
    items.push({
      label: `Weave in missing keywords: ${missingKeywords.slice(0, 5).join(', ')}.`,
      priority: 'high',
    });
  }
  const missingSkills = dims.skillsMatch.missing ?? [];
  if (missingSkills.length > 0) {
    items.push({
      label: `Add relevant skills you have: ${missingSkills.slice(0, 5).join(', ')}.`,
      priority: 'high',
    });
  }
  if (dims.experienceMatch.score < 70) {
    items.push({
      label: 'Highlight years of experience and seniority near the top.',
      priority: 'medium',
    });
  }
  if (dims.formatting.score < 75) {
    items.push({
      label: 'Use standard section headings and bullet points for clean parsing.',
      priority: 'medium',
    });
  }
  if (dims.education.score < 70) {
    items.push({
      label: 'Add or clarify your education section.',
      priority: 'low',
    });
  }
  if (!/\b\d+%|\b\d[\d,.]*\b/.test(text)) {
    items.push({
      label: 'Quantify achievements with numbers so they stand out to recruiters.',
      priority: 'medium',
    });
  }
  items.push({
    label: 'Save and submit as a text-based PDF (not a scanned image).',
    priority: 'low',
  });

  return items.map((item) => ({ ...item, id: createId('chk'), done: false }));
}

// Deterministic ATS scoring. With a job description, the keyword/skills/
// experience/education dimensions are measured against it; without one, they
// fall back to general in-demand criteria. Stable, so it's easy to unit-test.
export function scoreAtsHeuristic(
  text: string,
  jobDescription?: string,
): AtsContent {
  const jd = jobDescription?.trim() || undefined;

  const dimensions = {
    keywordMatch: scoreKeywords(text, jd),
    skillsMatch: scoreSkills(text, jd),
    experienceMatch: scoreExperience(text, jd),
    formatting: scoreFormatting(text),
    education: scoreEducation(text, jd),
  };

  // Weighted blend — keyword and skills matching dominate ATS ranking.
  const overallScore = Math.round(
    clamp(
      dimensions.keywordMatch.score * 0.3 +
        dimensions.skillsMatch.score * 0.25 +
        dimensions.experienceMatch.score * 0.2 +
        dimensions.formatting.score * 0.15 +
        dimensions.education.score * 0.1,
      0,
      100,
    ),
  );

  const jobTitle = jd
    ? jd.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80)
    : undefined;

  const summary =
    text.trim() === ''
      ? "We couldn't read any text from this resume, so ATS scoring isn't reliable. Re-upload a text-based file."
      : jd
        ? `Scored against the provided job description, this resume reaches ${overallScore}/100 ATS compatibility.`
        : `This resume scores ${overallScore}/100 for general ATS readiness. Add a job description to target a specific role.`;

  return {
    overallScore,
    summary,
    jobTitle,
    dimensions,
    checklist: buildChecklist(dimensions, text),
  };
}
