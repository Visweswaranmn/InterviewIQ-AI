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
  initialValue?: string; // prefill when re-scoring against the same JD
}

// Job-description box for ATS scoring. Optional: paste one and matching gets
// targeted to that role, leave it blank and we score general ATS readiness.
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
