/**
 * Shared, dependency-free signal extraction over resume (and job-description)
 * text. Both the analysis heuristic (Module 4) and the ATS heuristic (Module 5)
 * build on these detectors, so keyword/skill/section logic lives in one place.
 */

/** Canonical skills we can detect, matched case-insensitively on word boundaries. */
export const SKILL_DICTIONARY: string[] = [
  'JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Node.js', 'Express',
  'Python', 'Java', 'Go', 'Ruby', 'C++', 'C#', 'PHP', 'Rust', 'Swift',
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST',
  'HTML', 'CSS', 'Tailwind', 'SASS', 'Next.js', 'Redux',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD',
  'Git', 'Jenkins', 'Agile', 'Scrum', 'Jest', 'Cypress', 'Playwright',
  'Figma', 'Kafka', 'Microservices', 'Machine Learning', 'TensorFlow',
];

export const ACTION_VERBS = [
  'led', 'built', 'designed', 'improved', 'increased', 'reduced', 'launched',
  'managed', 'developed', 'created', 'implemented', 'optimized', 'delivered',
  'architected', 'shipped', 'drove', 'spearheaded', 'mentored', 'automated',
];

export const WEAK_PHRASES = [
  'responsible for', 'duties included', 'worked on', 'helped with',
  'team player', 'hard worker', 'detail-oriented', 'go-getter',
];

export const SECTION_PATTERNS: Record<string, RegExp> = {
  summary: /\b(summary|objective|profile|about)\b/i,
  experience: /\b(experience|employment|work history)\b/i,
  education: /\b(education|academic)\b/i,
  skills: /\b(skills|technologies|technical skills|competencies)\b/i,
};

export const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
export const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;
export const LINK_RE = /\b((?:https?:\/\/|www\.)[^\s]+|(?:linkedin\.com|github\.com)\/[^\s]+)/gi;
export const DEGREE_RE = /\b(b\.?s\.?|b\.?a\.?|m\.?s\.?|m\.?b\.?a\.?|ph\.?d\.?|bachelor|master|degree)\b/i;
export const YEARS_RE = /(\d+)\+?\s*(?:years|yrs)\b/i;

/** Escape a term for safe embedding in a RegExp. */
export function escapeRegExp(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Which of `terms` appear in `text` (whole-word, case-insensitive). */
export function detectTerms(text: string, terms: string[]): string[] {
  return terms.filter((term) =>
    new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i').test(text),
  );
}

export function detectSkills(text: string): string[] {
  return detectTerms(text, SKILL_DICTIONARY);
}

/** Section names detected from headings in the text. */
export function detectSections(text: string): string[] {
  return Object.entries(SECTION_PATTERNS)
    .filter(([, re]) => re.test(text))
    .map(([name]) => name);
}

/** Extract a stated years-of-experience figure, if present. */
export function extractYears(text: string): number | undefined {
  const match = text.match(YEARS_RE);
  return match ? Number(match[1]) : undefined;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'our', 'are', 'will', 'that', 'this',
  'have', 'from', 'your', 'their', 'they', 'them', 'has', 'was', 'were', 'been',
  'a', 'an', 'to', 'of', 'in', 'on', 'at', 'by', 'as', 'is', 'be', 'or', 'we',
  'work', 'team', 'role', 'job', 'ability', 'experience', 'years', 'strong',
  'plus', 'etc', 'including', 'across', 'within', 'using', 'able', 'looking',
]);

/**
 * Pull likely keywords from free text (e.g. a job description): recognized
 * skills plus the most frequent meaningful tokens. Used to compute match rates.
 */
export function extractKeywords(text: string, limit = 20): string[] {
  const skills = detectSkills(text);

  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().match(/[a-z][a-z+#.]{2,}/g) ?? []) {
    if (STOPWORDS.has(raw)) continue;
    counts.set(raw, (counts.get(raw) ?? 0) + 1);
  }

  const frequent = [...counts.entries()]
    .filter(([word, count]) => count >= 2 && word.length > 3)
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);

  // Skills first (canonical casing), then fill with frequent tokens, de-duped.
  const seen = new Set(skills.map((s) => s.toLowerCase()));
  const result = [...skills];
  for (const word of frequent) {
    if (result.length >= limit) break;
    if (!seen.has(word)) {
      seen.add(word);
      result.push(word);
    }
  }
  return result.slice(0, limit);
}
