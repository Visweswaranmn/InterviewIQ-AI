import type {
  CompanyType,
  Difficulty,
  ExperienceLevel,
  QuestionCategory,
} from '@/types/question';

/** Display labels + ordering for each enum, used by forms and badges. */

export const CATEGORY_META: { value: QuestionCategory; label: string }[] = [
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'technical', label: 'Technical' },
  { value: 'situational', label: 'Situational' },
  { value: 'coding', label: 'Coding' },
  { value: 'leadership', label: 'Leadership' },
];

export const EXPERIENCE_META: { value: ExperienceLevel; label: string }[] = [
  { value: 'entry', label: 'Entry level' },
  { value: 'mid', label: 'Mid level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead / Staff' },
];

export const COMPANY_META: { value: CompanyType; label: string }[] = [
  { value: 'any', label: 'Any company' },
  { value: 'startup', label: 'Startup' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'bigtech', label: 'Big Tech' },
  { value: 'agency', label: 'Agency' },
];

export const DIFFICULTY_META: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export const QUESTION_COUNTS = [5, 8, 10, 15] as const;

const CATEGORY_LABELS = Object.fromEntries(
  CATEGORY_META.map((c) => [c.value, c.label]),
) as Record<QuestionCategory, string>;

export function categoryLabel(category: QuestionCategory): string {
  return CATEGORY_LABELS[category];
}
