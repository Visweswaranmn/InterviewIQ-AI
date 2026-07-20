export type QuestionCategory =
  | 'behavioral'
  | 'technical'
  | 'situational'
  | 'coding'
  | 'leadership';

export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type CompanyType = 'startup' | 'enterprise' | 'bigtech' | 'agency' | 'any';

/** A single generated interview question with guidance for answering it. */
export interface InterviewQuestion {
  id: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  question: string;
  /** What a strong answer should cover. */
  hint: string;
}

/** The parameters that shape a generation request. */
export interface QuestionConfig {
  role: string;
  experienceLevel: ExperienceLevel;
  skills: string[];
  companyType: CompanyType;
  difficulty: Difficulty;
  categories: QuestionCategory[];
  count: number;
}

/** The AI/heuristic-generated payload. */
export interface QuestionSetContent {
  questions: InterviewQuestion[];
}

/** A generated set with provenance, returned to the client. */
export interface QuestionSet extends QuestionSetContent {
  id: string;
  createdAt: string;
  generatedBy: 'gemini' | 'openai' | 'mock';
  config: QuestionConfig;
}

/** A bookmarked question, saved for later review. */
export interface BookmarkedQuestion extends InterviewQuestion {
  bookmarkedAt: string;
  /** The role it was generated for, for context in the saved list. */
  role: string;
}
