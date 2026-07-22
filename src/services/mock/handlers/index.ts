import { authHandlers } from './auth';
import { resumeHandlers } from './resumes';
import { analysisHandlers } from './analysis';
import { atsHandlers } from './ats';
import { questionHandlers } from './questions';
import { bookmarkHandlers } from './bookmarks';
import { interviewHandlers } from './interview';
import { feedbackHandlers } from './feedback';
import { learningHandlers } from './learning';
import { analyticsHandlers } from './analytics';
import { notificationHandlers } from './notifications';
import { settingsHandlers } from './settings';

/** Aggregated MSW handlers. Future feature modules append their handlers here. */
export const handlers = [
  ...authHandlers,
  ...resumeHandlers,
  ...analysisHandlers,
  ...atsHandlers,
  ...questionHandlers,
  ...bookmarkHandlers,
  ...interviewHandlers,
  ...feedbackHandlers,
  ...learningHandlers,
  ...analyticsHandlers,
  ...notificationHandlers,
  ...settingsHandlers,
];
