import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { PageLoader } from '@/components/feedback/page-loader';
import { NotFoundPage } from '@/features/errors/pages/not-found-page';
import { ProtectedRoute } from '@/features/auth/components/protected-route';
import { PublicOnlyRoute } from '@/features/auth/components/public-only-route';

// Route-level code splitting: each page ships in its own chunk and loads on demand.
const LandingPage = lazyPage(() => import('@/features/landing/pages/landing-page'), 'LandingPage');
const AuthLayout = lazyPage(() => import('@/features/auth/components/auth-layout'), 'AuthLayout');
const LoginPage = lazyPage(() => import('@/features/auth/pages/login-page'), 'LoginPage');
const RegisterPage = lazyPage(() => import('@/features/auth/pages/register-page'), 'RegisterPage');
const ForgotPasswordPage = lazyPage(() => import('@/features/auth/pages/forgot-password-page'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyPage(() => import('@/features/auth/pages/reset-password-page'), 'ResetPasswordPage');
const AppLayout = lazyPage(() => import('@/app/layouts/app-layout'), 'AppLayout');
const ProfilePage = lazyPage(() => import('@/features/auth/pages/profile-page'), 'ProfilePage');
const ResumesPage = lazyPage(() => import('@/features/resumes/pages/resumes-page'), 'ResumesPage');
const ResumeAnalysisPage = lazyPage(() => import('@/features/analysis/pages/resume-analysis-page'), 'ResumeAnalysisPage');
const AtsScorePage = lazyPage(() => import('@/features/ats/pages/ats-score-page'), 'AtsScorePage');
const QuestionsPage = lazyPage(() => import('@/features/questions/pages/questions-page'), 'QuestionsPage');
const SavedQuestionsPage = lazyPage(() => import('@/features/questions/pages/saved-questions-page'), 'SavedQuestionsPage');
const MockInterviewPage = lazyPage(() => import('@/features/interview/pages/mock-interview-page'), 'MockInterviewPage');
const InterviewReviewPage = lazyPage(() => import('@/features/interview/pages/interview-review-page'), 'InterviewReviewPage');
const VoiceInterviewPage = lazyPage(() => import('@/features/voice/pages/voice-interview-page'), 'VoiceInterviewPage');
const LearningPlanPage = lazyPage(() => import('@/features/learning/pages/learning-plan-page'), 'LearningPlanPage');
const DashboardPage = lazyPage(() => import('@/features/dashboard/pages/dashboard-page'), 'DashboardPage');
const SettingsPage = lazyPage(() => import('@/features/settings/pages/settings-page'), 'SettingsPage');

// Lazy-load a named export as a route component. Named exports (rather than
// default) keep tree-shaking honest.
function lazyPage<T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) {
  return lazy(() => loader().then((module) => ({ default: module[name] })));
}

// Drop a lazy element into a Suspense boundary with the page-level fallback.
function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: withSuspense(<LandingPage />),
  },

  // Auth screens — redirect away if already signed in.
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: withSuspense(<AuthLayout />),
        children: [
          { path: ROUTES.login, element: <LoginPage /> },
          { path: ROUTES.register, element: <RegisterPage /> },
          { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
          { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
        ],
      },
    ],
  },

  // Authenticated app — guarded by a valid session.
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: withSuspense(<AppLayout />),
        children: [
          { path: ROUTES.dashboard, element: <DashboardPage /> },
          { path: ROUTES.resumes, element: <ResumesPage /> },
          { path: ROUTES.resumeAnalysis, element: <ResumeAnalysisPage /> },
          { path: ROUTES.atsScore, element: <AtsScorePage /> },
          { path: ROUTES.questions, element: <QuestionsPage /> },
          { path: ROUTES.savedQuestions, element: <SavedQuestionsPage /> },
          { path: ROUTES.mockInterview, element: <MockInterviewPage /> },
          { path: ROUTES.interviewReview, element: <InterviewReviewPage /> },
          { path: ROUTES.voiceInterview, element: <VoiceInterviewPage /> },
          { path: ROUTES.learningPlan, element: <LearningPlanPage /> },
          { path: ROUTES.profile, element: <ProfilePage /> },
          { path: ROUTES.settings, element: <SettingsPage /> },
        ],
      },
    ],
  },

  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
