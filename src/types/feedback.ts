export type FeedbackDimensionKey =
  | 'confidence'
  | 'communication'
  | 'technicalAccuracy'
  | 'grammar'
  | 'clarity'
  | 'completeness'
  | 'professionalism';

export interface FeedbackDimension {
  score: number;
  /** Narrative assessment for this dimension. */
  assessment: string;
  suggestions: string[];
}

export interface ImprovementStep {
  title: string;
  detail: string;
  priority: 'high' | 'medium' | 'low';
}

/** The AI/heuristic-generated feedback payload. */
export interface FeedbackContent {
  overallScore: number;
  /** The detailed report narrative. */
  summary: string;
  dimensions: Record<FeedbackDimensionKey, FeedbackDimension>;
  improvementPlan: ImprovementStep[];
}

/** Stored feedback for a specific interview session. */
export interface InterviewFeedback extends FeedbackContent {
  id: string;
  sessionId: string;
  createdAt: string;
  generatedBy: 'gemini' | 'openai' | 'mock';
}

/** Human labels + display order for the evaluated dimensions. */
export const FEEDBACK_DIMENSION_META: {
  key: FeedbackDimensionKey;
  label: string;
}[] = [
  { key: 'confidence', label: 'Confidence' },
  { key: 'communication', label: 'Communication' },
  { key: 'technicalAccuracy', label: 'Technical Accuracy' },
  { key: 'grammar', label: 'Grammar' },
  { key: 'clarity', label: 'Clarity' },
  { key: 'completeness', label: 'Completeness' },
  { key: 'professionalism', label: 'Professionalism' },
];
