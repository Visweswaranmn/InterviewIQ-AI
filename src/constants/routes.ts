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
  resumeAnalysis: '/app/resumes/analysis',
  atsScore: '/app/ats',
  questions: '/app/questions',
  mockInterview: '/app/mock-interview',
  voiceInterview: '/app/voice-interview',
  feedback: '/app/feedback',
  learningPlan: '/app/learning-plan',
  analytics: '/app/analytics',
  settings: '/app/settings',
  profile: '/app/settings/profile',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
