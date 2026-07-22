import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, RefreshCw, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage, isApiError } from '@/services/api/errors';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/layout/page-header';
import { toast } from '@/store/toast-store';
import { useResume } from '@/features/resumes/hooks/use-resumes';
import { useAtsScore, useGenerateAts } from '../hooks/use-ats';
import { AtsInputForm } from '../components/ats-input-form';
import { AtsScoreReport } from '../components/ats-score-report';

export function AtsScorePage() {
  const { id = '' } = useParams();
  const resumeQuery = useResume(id);
  const scoreQuery = useAtsScore(id);
  const generate = useGenerateAts(id);
  const [showForm, setShowForm] = useState(false);

  const resume = resumeQuery.data;
  const score = scoreQuery.data;
  const isReady = !resumeQuery.isLoading && !scoreQuery.isLoading;
  const resumeNotFound =
    isApiError(resumeQuery.error) && resumeQuery.error.status === 404;
  const resumeLoadFailed = resumeQuery.isError && !resumeNotFound;

  const handleGenerate = (jobDescription?: string) => {
    generate.mutate(
      { jobDescription },
      {
        onSuccess: () => {
          toast.success('ATS score ready');
          setShowForm(false);
        },
        onError: (error) =>
          toast.error('Scoring failed', { description: getErrorMessage(error) }),
      },
    );
  };

  return (
    <>
      <title>ATS score · InterviewIQ AI</title>

      <PageHeader
        title={resume ? `ATS Score · ${resume.name}` : 'ATS Score'}
        description="See how applicant tracking systems read and rank your resume."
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
              {score && !generate.isPending && (
                <Button variant="outline" onClick={() => setShowForm((v) => !v)}>
                  <RefreshCw aria-hidden />
                  Re-score
                </Button>
              )}
            </div>
          ) : undefined
        }
      />

      <Container className="py-8">
        {!isReady ? (
          <AtsSkeleton />
        ) : resumeLoadFailed ? (
          <LoadError onRetry={() => resumeQuery.refetch()} />
        ) : !resume ? (
          <NotFound />
        ) : (
          <div className="space-y-6">
            {(!score || showForm) && (
              <AtsInputForm
                onGenerate={handleGenerate}
                isGenerating={generate.isPending}
              />
            )}

            {generate.isPending ? (
              <Running />
            ) : score ? (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Scored {format(new Date(score.createdAt), "MMM d, yyyy 'at' h:mm a")}
                  {score.hasJobDescription
                    ? ' against a job description'
                    : ' for general ATS readiness'}
                </p>
                <AtsScoreReport score={score} />
              </div>
            ) : null}
          </div>
        )}
      </Container>
    </>
  );
}

function Running() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-20 text-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        <div className="space-y-1">
          <p className="font-medium">Scoring your resume…</p>
          <p className="text-sm text-muted-foreground">
            Matching keywords, skills, experience, and formatting.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function AtsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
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
