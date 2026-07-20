import { authHandlers } from './auth';
import { resumeHandlers } from './resumes';
import { analysisHandlers } from './analysis';
import { atsHandlers } from './ats';

/** Aggregated MSW handlers. Future feature modules append their handlers here. */
export const handlers = [
  ...authHandlers,
  ...resumeHandlers,
  ...analysisHandlers,
  ...atsHandlers,
];
