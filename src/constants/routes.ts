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
  atsScore: '/app/ats',
  questions: '/app/questions',
  mockInterview: '/app/mock-interview',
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
} as const;
