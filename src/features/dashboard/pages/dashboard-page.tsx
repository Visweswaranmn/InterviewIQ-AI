import { Link } from 'react-router-dom';
import {
  Award,
  Clock,
  FileText,
  Flame,
  Gauge,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { Container } from '@/components/ui/container';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { useAnalyticsSummary } from '../hooks/use-analytics-summary';
import { StatTile } from '../components/stat-tile';
import { WeeklyProgressChart } from '../components/weekly-progress-chart';
import { ScoreTrendChart } from '../components/score-trend-chart';
import { SkillSnapshotCard } from '../components/skill-snapshot-card';
import { WeakAreasCard } from '../components/weak-areas-card';
import { UpcomingTasksCard } from '../components/upcoming-tasks-card';
import { RecentActivityList } from '../components/recent-activity-list';
import { AchievementsGrid } from '../components/achievements-grid';

export function DashboardPage() {
  const { data: summary, isLoading, isError, refetch } = useAnalyticsSummary();

  return (
    <>
      <title>Dashboard · InterviewIQ AI</title>
      <PageHeader
        title="Dashboard"
        description="Your interview-prep progress at a glance."
      />

      <Container className="space-y-6 py-8">
        {isLoading ? (
          <DashboardSkeleton />
        ) : isError || !summary ? (
          <DashboardError onRetry={() => refetch()} />
        ) : summary.recentActivity.length === 0 ? (
          <GettingStarted />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <StatTile
                icon={MessageCircle}
                label="Interviews"
                value={String(summary.stats.completedInterviews)}
              />
              <StatTile
                icon={Sparkles}
                label="Avg. AI Score"
                value={summary.stats.averageInterviewScore?.toString() ?? '—'}
                tone={
                  (summary.stats.averageInterviewScore ?? 0) >= 75
                    ? 'success'
                    : 'default'
                }
              />
              <StatTile
                icon={Gauge}
                label="ATS Score"
                value={summary.stats.atsScore?.toString() ?? '—'}
                tone={(summary.stats.atsScore ?? 0) >= 75 ? 'success' : 'default'}
              />
              <StatTile
                icon={FileText}
                label="Resume Quality"
                value={summary.stats.resumeQualityScore?.toString() ?? '—'}
              />
              <StatTile
                icon={Flame}
                label="Streak"
                value={`${summary.stats.learningStreakDays}d`}
                tone={summary.stats.learningStreakDays >= 3 ? 'success' : 'default'}
              />
              <StatTile
                icon={Clock}
                label="Time Practiced"
                value={`${summary.stats.totalPracticeMinutes}m`}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <WeeklyProgressChart data={summary.weeklyProgress} />
              <ScoreTrendChart data={summary.scoreTrend} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <SkillSnapshotCard skills={summary.skillSnapshot} />
              <WeakAreasCard areas={summary.weakAreas} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <UpcomingTasksCard
                tasks={summary.upcomingTasks}
                hasPlan={summary.stats.planCompletionRate !== null}
              />
              <RecentActivityList items={summary.recentActivity} />
            </div>

            <AchievementsGrid achievements={summary.achievements} />
          </>
        )}
      </Container>
    </>
  );
}

function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <p className="text-muted-foreground">
          We couldn't load your dashboard. Please try again.
        </p>
        <Button variant="outline" onClick={onRetry}>
          <RotateCcw aria-hidden />
          Retry
        </Button>
      </CardContent>
    </Card>
  );
}

function GettingStarted() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Award className="size-8" aria-hidden />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="text-lg font-semibold">Welcome to InterviewIQ</h2>
          <p className="text-sm text-muted-foreground">
            Upload a resume and run your first mock interview to start
            tracking your progress here.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to={ROUTES.resumes} className={buttonVariants()}>
            Upload a resume
          </Link>
          <Link
            to={ROUTES.mockInterview}
            className={buttonVariants({ variant: 'outline' })}
          >
            Start a mock interview
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
