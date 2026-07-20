export type AtsDimensionKey =
  | 'keywordMatch'
  | 'skillsMatch'
  | 'experienceMatch'
  | 'formatting'
  | 'education';

/** A scored dimension with the evidence behind it. */
export interface AtsDimension {
  score: number;
  detail: string;
  /** Terms found in both the resume and the target (keyword/skills only). */
  matched?: string[];
  /** Target terms missing from the resume (keyword/skills only). */
  missing?: string[];
}

export interface AtsChecklistItem {
  id: string;
  label: string;
  priority: 'high' | 'medium' | 'low';
  /** User-toggled completion state. */
  done: boolean;
}

/** The AI/heuristic-generated portion of an ATS score. */
export interface AtsContent {
  overallScore: number;
  summary: string;
  jobTitle?: string;
  dimensions: Record<AtsDimensionKey, AtsDimension>;
  checklist: AtsChecklistItem[];
}

/** A stored ATS score for a specific resume version. */
export interface AtsScore extends AtsContent {
  id: string;
  resumeId: string;
  versionId: string;
  createdAt: string;
  generatedBy: 'gemini' | 'openai' | 'mock';
  /** Whether it was scored against a pasted job description. */
  hasJobDescription: boolean;
}

export interface GenerateAtsRequest {
  jobDescription?: string;
}

/** Human labels + display order for the scored dimensions. */
export const ATS_DIMENSION_META: {
  key: AtsDimensionKey;
  label: string;
}[] = [
  { key: 'keywordMatch', label: 'Keyword Match' },
  { key: 'skillsMatch', label: 'Skills Match' },
  { key: 'experienceMatch', label: 'Experience Match' },
  { key: 'formatting', label: 'Formatting' },
  { key: 'education', label: 'Education' },
];
