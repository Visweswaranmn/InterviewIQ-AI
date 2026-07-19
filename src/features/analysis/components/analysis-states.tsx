import { Loader2, ScanSearch, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

/** Shown when a resume version has never been analyzed. */
export function AnalysisEmptyState({
  onRun,
  isRunning,
}: {
  onRun: () => void;
  isRunning: boolean;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ScanSearch className="size-8" aria-hidden />
        </span>
        <div className="max-w-sm space-y-1.5">
          <h2 className="text-lg font-semibold">Analyze this resume</h2>
          <p className="text-sm text-muted-foreground">
            Get an AI breakdown of strengths, gaps, ATS compatibility, keywords,
            and specific ways to improve.
          </p>
        </div>
        <Button size="lg" onClick={onRun} isLoading={isRunning}>
          <Sparkles aria-hidden />
          Run AI analysis
        </Button>
      </CardContent>
    </Card>
  );
}

/** Shown while an analysis is in flight. */
export function AnalysisRunning() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-20 text-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        <div className="space-y-1">
          <p className="font-medium">Analyzing your resume…</p>
          <p className="text-sm text-muted-foreground">
            Reviewing structure, impact, keywords, and formatting.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
