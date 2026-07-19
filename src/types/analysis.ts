export type RecommendationPriority = 'high' | 'medium' | 'low';

export interface GrammarIssue {
  /** The problematic text or pattern found in the resume. */
  text: string;
  /** A concrete suggested fix. */
  suggestion: string;
}

export interface Recommendation {
  title: string;
  detail: string;
  priority: RecommendationPriority;
}

/** Structured facts pulled out of the resume text. */
export interface ExtractedResumeInfo {
  name?: string;
  title?: string;
  yearsExperience?: number;
  skills: string[];
  education?: string;
  email?: string;
  phone?: string;
  links: string[];
}

/**
 * The AI-generated portion of an analysis — identical whether produced by a
 * live model or the deterministic mock, so the UI never branches on provider.
 */
export interface AnalysisContent {
  /** 0–100 overall resume quality. */
  overallScore: number;
  summary: string;
  atsCompatibility: {
    /** 0–100 headline ATS score; the detailed breakdown lives in Module 5. */
    score: number;
    notes: string;
  };
  strengths: string[];
  weaknesses: string[];
  keywords: {
    present: string[];
    missing: string[];
  };
  grammarIssues: GrammarIssue[];
  formattingSuggestions: string[];
  recommendations: Recommendation[];
  extractedInfo: ExtractedResumeInfo;
}

/** A stored analysis: AI content plus identity and provenance. */
export interface ResumeAnalysis extends AnalysisContent {
  id: string;
  resumeId: string;
  versionId: string;
  createdAt: string;
  /** Which engine produced it, surfaced in the UI for transparency. */
  generatedBy: 'gemini' | 'openai' | 'mock';
}
