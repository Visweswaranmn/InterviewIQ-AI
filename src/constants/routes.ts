/**
 * Centralized route table. Referencing `ROUTES.dashboard` instead of a raw
 * string keeps navigation refactors to a single edit and prevents typos in
 * `<Link>`/`navigate()` targets.
 */
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',

  dashboard: '/app',
  resumes: '/app/resumes',
  /** Route pattern; build a concrete path with `paths.resumeAnalysis(id)`. */
  resumeAnalysis: '/app/resumes/:id/analysis',
  /** Route pattern; build a concrete path with `paths.atsScore(id)`. */
  atsScore: '/app/resumes/:id/ats',
  questions: '/app/questions',
  savedQuestions: '/app/questions/saved',
  mockInterview: '/app/mock-interview',
  /** Route pattern; build with `paths.interviewReview(id)`. */
  interviewReview: '/app/mock-interview/:id',
  voiceInterview: '/app/voice-interview',
  feedback: '/app/feedback',
  learningPlan: '/app/learning-plan',
  analytics: '/app/analytics',
  settings: '/app/settings',
  profile: '/app/profile',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

/** Builders for parameterized routes, so callers never hand-format paths. */
export const paths = {
  resumeAnalysis: (id: string) => `/app/resumes/${id}/analysis`,
  atsScore: (id: string) => `/app/resumes/${id}/ats`,
  interviewReview: (id: string) => `/app/mock-interview/${id}`,
} as const;
