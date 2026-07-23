// One route table. Using ROUTES.dashboard instead of a bare string means a
// path change is a single edit, and you can't typo a <Link>/navigate() target.
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',

  dashboard: '/app',
  resumes: '/app/resumes',
  // these three are patterns — build the real path via paths.* below
  resumeAnalysis: '/app/resumes/:id/analysis',
  atsScore: '/app/resumes/:id/ats',
  questions: '/app/questions',
  savedQuestions: '/app/questions/saved',
  mockInterview: '/app/mock-interview',
  interviewReview: '/app/mock-interview/:id',
  voiceInterview: '/app/voice-interview',
  learningPlan: '/app/learning-plan',
  settings: '/app/settings',
  profile: '/app/profile',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

// Builders for the parameterized routes so nobody hand-formats a path.
export const paths = {
  resumeAnalysis: (id: string) => `/app/resumes/${id}/analysis`,
  atsScore: (id: string) => `/app/resumes/${id}/ats`,
  interviewReview: (id: string) => `/app/mock-interview/${id}`,
} as const;
