import { authHandlers } from './auth';
import { resumeHandlers } from './resumes';
import { analysisHandlers } from './analysis';

/** Aggregated MSW handlers. Future feature modules append their handlers here. */
export const handlers = [...authHandlers, ...resumeHandlers, ...analysisHandlers];
