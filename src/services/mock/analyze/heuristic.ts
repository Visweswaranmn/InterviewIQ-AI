import { clamp } from '@/lib/utils';
import type {
  AnalysisContent,
  GrammarIssue,
  Recommendation,
} from '@/types/analysis';

/** Canonical skills we can detect, matched case-insensitively on word boundaries. */
const SKILL_DICTIONARY: string[] = [
  'JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Node.js', 'Express',
  'Python', 'Java', 'Go', 'Ruby', 'C++', 'C#', 'PHP', 'Rust', 'Swift',
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST',
  'HTML', 'CSS', 'Tailwind', 'SASS', 'Next.js', 'Redux',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD',
  'Git', 'Jenkins', 'Agile', 'Scrum', 'Jest', 'Cypress', 'Playwright',
  'Figma', 'Kafka', 'Microservices', 'Machine Learning', 'TensorFlow',
];

/** High-value keywords worth suggesting when absent. */
const IN_DEMAND = [
  'TypeScript', 'React', 'AWS', 'Docker', 'CI/CD', 'testing', 'Agile',
  'GraphQL', 'system design', 'leadership',
];

const ACTION_VERBS = [
  'led', 'built', 'designed', 'improved', 'increased', 'reduced', 'launched',
  'managed', 'developed', 'created', 'implemented', 'optimized', 'delivered',
  'architected', 'shipped', 'drove', 'spearheaded', 'mentored', 'automated',
];

const WEAK_PHRASES = [
  'responsible for', 'duties included', 'worked on', 'helped with',
  'team player', 'hard worker', 'detail-oriented', 'go-getter',
];

const SECTION_PATTERNS: Record<string, RegExp> = {
  summary: /\b(summary|objective|profile|about)\b/i,
  experience: /\b(experience|employment|work history)\b/i,
  education: /\b(education|academic)\b/i,
  skills: /\b(skills|technologies|technical skills|competencies)\b/i,
};

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;
const LINK_RE = /\b((?:https?:\/\/|www\.)[^\s]+|(?:linkedin\.com|github\.com)\/[^\s]+)/gi;
const DEGREE_RE = /\b(b\.?s\.?|b\.?a\.?|m\.?s\.?|m\.?b\.?a\.?|ph\.?d\.?|bachelor|master|degree)\b/i;
const YEARS_RE = /(\d+)\+?\s*(?:years|yrs)\b/i;

function countMatches(text: string, terms: string[]): string[] {
  return terms.filter((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
  });
}

function extractInfo(text: string, skills: string[]) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] ?? '';
  const looksLikeName =
    firstLine.length > 0 &&
    firstLine.split(/\s+/).length <= 4 &&
    !/\d|@/.test(firstLine);

  const links = Array.from(text.matchAll(LINK_RE), (m) => m[0]).slice(0, 5);
  const educationLine = lines.find((l) => DEGREE_RE.test(l));
  const yearsMatch = text.match(YEARS_RE);

  return {
    name: looksLikeName ? firstLine : undefined,
    title: looksLikeName && lines[1] && lines[1].length <= 60 ? lines[1] : undefined,
    yearsExperience: yearsMatch ? Number(yearsMatch[1]) : undefined,
    skills,
    education: educationLine,
    email: text.match(EMAIL_RE)?.[0],
    phone: text.match(PHONE_RE)?.[0]?.trim(),
    links,
  };
}

/**
 * Produce a full, deterministic resume analysis from extracted text using a set
 * of readability and content heuristics. It powers keyless mode and is stable
 * enough to unit test — the same input always yields the same analysis.
 */
export function analyzeResumeHeuristic(text: string): AnalysisContent {
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const skills = countMatches(text, SKILL_DICTIONARY);
  const actionVerbs = countMatches(text, ACTION_VERBS);
  const weakPhrases = countMatches(text, WEAK_PHRASES);
  const sections = Object.entries(SECTION_PATTERNS).filter(([, re]) =>
    re.test(text),
  ).map(([name]) => name);

  const quantifications = (text.match(/\b\d+%|\b\d[\d,.]*\b/g) ?? []).length;
  const bulletCount = (text.match(/^[\s]*[•\-*]/gm) ?? []).length;
  const usesFirstPerson = /\b(i|my|me)\b/i.test(text) && /\bI\b/.test(text);
  const hasEmail = EMAIL_RE.test(text);
  const hasContact = hasEmail || PHONE_RE.test(text);

  const has = (s: string) => sections.includes(s);

  // --- Overall score -------------------------------------------------------
  let overall = 45;
  if (has('summary')) overall += 6;
  if (has('experience')) overall += 10;
  if (has('education')) overall += 6;
  if (has('skills')) overall += 6;
  overall += clamp(skills.length, 0, 8);
  overall += clamp(actionVerbs.length * 1.5, 0, 9);
  overall += clamp(quantifications, 0, 8);
  if (bulletCount >= 3) overall += 4;
  if (hasContact) overall += 4;
  if (wordCount >= 350 && wordCount <= 900) overall += 6;
  overall -= weakPhrases.length * 2;
  if (usesFirstPerson) overall -= 5;
  if (wordCount > 0 && wordCount < 200) overall -= 10;
  if (wordCount > 1200) overall -= 6;
  if (wordCount === 0) overall = 0;
  const overallScore = Math.round(clamp(overall, 0, 100));

  // --- ATS score -----------------------------------------------------------
  let ats = 50;
  ats += sections.length * 6;
  ats += clamp(skills.length * 1.5, 0, 15);
  if (hasContact) ats += 6;
  if (bulletCount >= 3) ats += 5;
  if (wordCount === 0) ats = 15;
  const atsScore = Math.round(clamp(ats, 0, 100));

  // --- Qualitative findings ------------------------------------------------
  const strengths: string[] = [];
  if (quantifications >= 3)
    strengths.push('Achievements are backed by concrete numbers and metrics.');
  if (actionVerbs.length >= 4)
    strengths.push('Strong, action-oriented language throughout.');
  if (skills.length >= 5)
    strengths.push(`Clear technical footprint with ${skills.length} recognizable skills.`);
  if (has('summary'))
    strengths.push('Opens with a summary that frames your candidacy.');
  if (hasContact) strengths.push('Contact details are present and parseable.');
  if (strengths.length === 0)
    strengths.push('Provides a starting point to build on.');

  const weaknesses: string[] = [];
  if (!has('summary'))
    weaknesses.push('No professional summary to anchor the reader.');
  if (quantifications < 3)
    weaknesses.push('Few quantified results — impact is hard to gauge.');
  if (actionVerbs.length < 3)
    weaknesses.push('Bullet points lean passive; lead with strong verbs.');
  if (!has('skills'))
    weaknesses.push('Missing a dedicated skills section for keyword matching.');
  if (usesFirstPerson)
    weaknesses.push('Uses first-person pronouns; resumes read better without them.');
  if (weakPhrases.length > 0)
    weaknesses.push(`Contains weak filler phrasing (e.g. "${weakPhrases[0]}").`);
  if (weaknesses.length === 0)
    weaknesses.push('Minor polish only — the fundamentals are solid.');

  // --- Grammar / phrasing --------------------------------------------------
  const grammarIssues: GrammarIssue[] = [];
  for (const phrase of weakPhrases.slice(0, 3)) {
    grammarIssues.push({
      text: phrase,
      suggestion: `Replace "${phrase}" with a specific accomplishment and an action verb.`,
    });
  }
  if (usesFirstPerson) {
    grammarIssues.push({
      text: 'First-person pronouns (I, my, me)',
      suggestion: 'Drop pronouns and start bullets with a verb, e.g. "Led…".',
    });
  }
  if (/\s{2,}/.test(text)) {
    grammarIssues.push({
      text: 'Inconsistent spacing',
      suggestion: 'Normalize double spaces to keep formatting clean for parsers.',
    });
  }

  // --- Formatting ----------------------------------------------------------
  const formattingSuggestions: string[] = [];
  if (bulletCount < 3)
    formattingSuggestions.push('Use bullet points to make experience skimmable.');
  if (wordCount > 900)
    formattingSuggestions.push('Trim toward one page — aim for 400–800 words.');
  if (wordCount > 0 && wordCount < 250)
    formattingSuggestions.push('Expand with more detail on impact and scope.');
  if (sections.length < 3)
    formattingSuggestions.push('Add clear section headings (Summary, Experience, Skills, Education).');
  if (formattingSuggestions.length === 0)
    formattingSuggestions.push('Formatting is clean and ATS-friendly.');

  // --- Recommendations -----------------------------------------------------
  const recommendations: Recommendation[] = [];
  if (quantifications < 3)
    recommendations.push({
      title: 'Quantify your impact',
      detail: 'Add metrics to your top bullets — %, $, time saved, users, scale.',
      priority: 'high',
    });
  if (!has('summary'))
    recommendations.push({
      title: 'Add a professional summary',
      detail: 'Open with 2–3 lines on your role, strengths, and target.',
      priority: 'high',
    });
  if (!has('skills'))
    recommendations.push({
      title: 'Add a skills section',
      detail: 'List core technologies so ATS keyword matching can find them.',
      priority: 'medium',
    });
  if (weakPhrases.length > 0)
    recommendations.push({
      title: 'Cut filler phrasing',
      detail: 'Swap generic phrases for concrete, verb-led accomplishments.',
      priority: 'medium',
    });
  recommendations.push({
    title: 'Tailor keywords to each role',
    detail: 'Mirror the language of the job description to lift your ATS match.',
    priority: 'low',
  });

  const missing = IN_DEMAND.filter(
    (k) => !new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text),
  ).slice(0, 6);

  const summary =
    wordCount === 0
      ? "We couldn't read any text from this file — it may be scanned or image-based. Re-upload a text-based PDF or DOCX for a full analysis."
      : `This resume scores ${overallScore}/100. ${
          overallScore >= 75
            ? 'A strong foundation with a few high-leverage tweaks left.'
            : overallScore >= 55
              ? 'A solid base that will benefit from sharper impact and keywords.'
              : 'There is meaningful room to strengthen structure, impact, and keywords.'
        }`;

  return {
    overallScore,
    summary,
    atsCompatibility: {
      score: atsScore,
      notes:
        atsScore >= 70
          ? 'Well-structured for applicant tracking systems.'
          : 'Add standard sections and relevant keywords to improve parsing and ranking.',
    },
    strengths,
    weaknesses,
    keywords: { present: skills, missing },
    grammarIssues,
    formattingSuggestions,
    recommendations,
    extractedInfo: extractInfo(text, skills),
  };
}
