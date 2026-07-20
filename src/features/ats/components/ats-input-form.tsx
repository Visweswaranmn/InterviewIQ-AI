import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface AtsInputFormProps {
  onGenerate: (jobDescription?: string) => void;
  isGenerating: boolean;
  /** Existing job description to prefill when re-scoring. */
  initialValue?: string;
}

/**
 * Job-description input for ATS scoring. The description is optional — with it,
 * matching is targeted to the role; without it, general ATS readiness is scored.
 */
export function AtsInputForm({
  onGenerate,
  isGenerating,
  initialValue = '',
}: AtsInputFormProps) {
  const [jobDescription, setJobDescription] = useState(initialValue);
  const trimmed = jobDescription.trim();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Score against a job</CardTitle>
        <CardDescription>
          Paste a job description to see how well your resume matches it — or
          score general ATS readiness without one.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here (optional)…"
          className="min-h-40"
          aria-label="Job description"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => onGenerate(trimmed || undefined)}
            isLoading={isGenerating}
          >
            <Sparkles aria-hidden />
            {trimmed ? 'Score against this job' : 'Score ATS readiness'}
          </Button>
          {trimmed && (
            <button
              type="button"
              onClick={() => setJobDescription('')}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
