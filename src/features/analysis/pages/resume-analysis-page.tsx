import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage, isApiError } from '@/services/api/errors';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/layout/page-header';
import { toast } from '@/store/toast-store';
import { useResume } from '@/features/resumes/hooks/use-resumes';
import { useAnalysis, useRunAnalysis } from '../hooks/use-analysis';
import { AnalysisReport } from '../components/analysis-report';
import {
  AnalysisEmptyState,
  AnalysisRunning,
} from '../components/analysis-states';

export function ResumeAnalysisPage() {
  const { id = '' } = useParams();
  const resumeQuery = useResume(id);
  const analysisQuery = useAnalysis(id);
  const run = useRunAnalysis(id);

  const handleRun = () => {
    run.mutate(undefined, {
      onSuccess: () => toast.success('Analysis complete'),
      onError: (error) =>
        toast.error('Analysis failed', { description: getErrorMessage(error) }),
    });
  };

  const resume = resumeQuery.data;
  const analysis = analysisQuery.data;
  const isReady = !resumeQuery.isLoading && !analysisQuery.isLoading;
  const resumeNotFound =
    isApiError(resumeQuery.error) && resumeQuery.error.status === 404;
  const resumeLoadFailed = resumeQuery.isError && !resumeNotFound;

  return (
    <>
      <title>Resume analysis · InterviewIQ AI</title>

      <PageHeader
        title={resume ? `Analysis · ${resume.name}` : 'Resume analysis'}
        description="AI review of your resume's strengths, ATS compatibility, and fixes."
        actions={
          isReady && resume ? (
            <div className="flex items-center gap-2">
              <Link
                to={ROUTES.resumes}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="mr-1 inline size-4" aria-hidden />
                Resumes
              </Link>
              {analysis && (
                <Button
                  variant="outline"
                  onClick={handleRun}
                  isLoading={run.isPending}
                >
                  <RefreshCw aria-hidden />
                  Re-run
                </Button>
              )}
            </div>
          ) : undefined
        }
      />

      <Container className="py-8">
        {!isReady ? (
          <AnalysisSkeleton />
        ) : resumeLoadFailed ? (
          <LoadError onRetry={() => resumeQuery.refetch()} />
        ) : !resume ? (
          <NotFound />
        ) : run.isPending ? (
          <AnalysisRunning />
        ) : analysis ? (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Analyzed {format(new Date(analysis.createdAt), "MMM d, yyyy 'at' h:mm a")}
            </p>
            <AnalysisReport analysis={analysis} />
          </div>
        ) : (
          <AnalysisEmptyState onRun={handleRun} isRunning={run.isPending} />
        )}
      </Container>
    </>
  );
}

function AnalysisSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-muted-foreground">
        This resume doesn't exist or was deleted.
      </p>
      <Link
        to={ROUTES.resumes}
        className="text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="mr-1 inline size-4" aria-hidden />
        Back to resumes
      </Link>
    </div>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-muted-foreground">
        We couldn't load this resume. Please try again.
      </p>
      <Button variant="outline" onClick={onRetry}>
        <RotateCcw aria-hidden />
        Retry
      </Button>
    </div>
  );
}
