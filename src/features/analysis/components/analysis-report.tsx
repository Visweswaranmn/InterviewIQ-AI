import {
  AlignLeft,
  BadgeCheck,
  Check,
  KeyRound,
  Lightbulb,
  Sparkles,
  SpellCheck,
  TriangleAlert,
  UserRound,
  X,
} from 'lucide-react';
import type {
  RecommendationPriority,
  ResumeAnalysis,
} from '@/types/analysis';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScoreRing } from '@/components/ui/score-ring';

const PRIORITY_VARIANT: Record<
  RecommendationPriority,
  'destructive' | 'warning' | 'secondary'
> = {
  high: 'destructive',
  medium: 'warning',
  low: 'secondary',
};

/** Full analysis report for a resume version. */
export function AnalysisReport({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <div className="space-y-6">
      <ScoreOverview analysis={analysis} />

      <div className="grid gap-6 lg:grid-cols-2">
        <StrengthsWeaknesses
          strengths={analysis.strengths}
          weaknesses={analysis.weaknesses}
        />
        <ExtractedInfoCard analysis={analysis} />
      </div>

      <RecommendationsCard analysis={analysis} />

      <div className="grid gap-6 lg:grid-cols-2">
        <KeywordsCard analysis={analysis} />
        <WritingReviewCard analysis={analysis} />
      </div>
    </div>
  );
}

function ScoreOverview({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <ScoreRing value={analysis.overallScore} sublabel="/ 100" size={132} />
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">Overall resume score</h2>
            <GeneratedByBadge by={analysis.generatedBy} />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {analysis.summary}
          </p>
          <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
            <ScoreRing
              value={analysis.atsCompatibility.score}
              size={64}
              strokeWidth={7}
            />
            <div>
              <p className="text-sm font-medium">ATS compatibility</p>
              <p className="text-xs text-muted-foreground">
                {analysis.atsCompatibility.notes}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function GeneratedByBadge({ by }: { by: ResumeAnalysis['generatedBy'] }) {
  if (by === 'mock') {
    return (
      <Badge variant="secondary" title="Set an API key to use a live model">
        <Sparkles /> Sample analysis
      </Badge>
    );
  }
  return (
    <Badge variant="default">
      <BadgeCheck /> Analyzed by {by === 'gemini' ? 'Gemini' : 'OpenAI'}
    </Badge>
  );
}

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base [&_svg]:size-4 [&_svg]:text-muted-foreground">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function StrengthsWeaknesses({
  strengths,
  weaknesses,
}: {
  strengths: string[];
  weaknesses: string[];
}) {
  return (
    <SectionCard title="Strengths & weaknesses" icon={<BadgeCheck />}>
      <div className="space-y-4">
        <PointList items={strengths} tone="success" />
        <PointList items={weaknesses} tone="destructive" />
      </div>
    </SectionCard>
  );
}

function PointList({
  items,
  tone,
}: {
  items: string[];
  tone: 'success' | 'destructive';
}) {
  const Icon = tone === 'success' ? Check : X;
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm">
          <span
            className={cn(
              'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full',
              tone === 'success'
                ? 'bg-success/15 text-success'
                : 'bg-destructive/15 text-destructive',
            )}
          >
            <Icon className="size-3" aria-hidden />
          </span>
          <span className="text-foreground/90">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function RecommendationsCard({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <SectionCard title="Recommendations" icon={<Lightbulb />}>
      <ul className="space-y-3">
        {analysis.recommendations.map((rec, i) => (
          <li
            key={i}
            className="flex items-start gap-3 rounded-lg border p-3"
          >
            <Badge
              variant={PRIORITY_VARIANT[rec.priority]}
              className="mt-0.5 shrink-0 capitalize"
            >
              {rec.priority}
            </Badge>
            <div>
              <p className="text-sm font-medium">{rec.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{rec.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function KeywordsCard({ analysis }: { analysis: ResumeAnalysis }) {
  const { present, missing } = analysis.keywords;
  return (
    <SectionCard title="Keyword optimization" icon={<KeyRound />}>
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Detected in your resume
          </p>
          <ChipRow items={present} tone="success" empty="No recognizable keywords detected." />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Worth adding
          </p>
          <ChipRow items={missing} tone="muted" empty="Great coverage — nothing critical missing." />
        </div>
      </div>
    </SectionCard>
  );
}

function ChipRow({
  items,
  tone,
  empty,
}: {
  items: string[];
  tone: 'success' | 'muted';
  empty: string;
}) {
  if (items.length === 0)
    return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className={cn(
            'rounded-md px-2 py-0.5 text-xs font-medium',
            tone === 'success'
              ? 'bg-success/12 text-success'
              : 'border border-dashed border-border text-muted-foreground',
          )}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function ExtractedInfoCard({ analysis }: { analysis: ResumeAnalysis }) {
  const info = analysis.extractedInfo;
  const rows: { label: string; value?: string }[] = [
    { label: 'Name', value: info.name },
    { label: 'Title', value: info.title },
    {
      label: 'Experience',
      value: info.yearsExperience ? `${info.yearsExperience} years` : undefined,
    },
    { label: 'Education', value: info.education },
    { label: 'Email', value: info.email },
    { label: 'Phone', value: info.phone },
  ].filter((row) => row.value);

  return (
    <SectionCard title="Extracted information" icon={<UserRound />}>
      <dl className="space-y-2.5">
        {rows.map((row) => (
          <div key={row.label} className="flex gap-3 text-sm">
            <dt className="w-24 shrink-0 text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 flex-1 truncate font-medium">{row.value}</dd>
          </div>
        ))}
        {info.skills.length > 0 && (
          <div className="pt-1">
            <p className="mb-2 text-sm text-muted-foreground">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {info.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
        {rows.length === 0 && info.skills.length === 0 && (
          <p className="text-sm text-muted-foreground">
            We couldn't extract structured details from this file.
          </p>
        )}
      </dl>
    </SectionCard>
  );
}

function WritingReviewCard({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <SectionCard title="Writing & formatting" icon={<SpellCheck />}>
      <div className="space-y-4">
        {analysis.grammarIssues.length > 0 && (
          <ul className="space-y-2.5">
            {analysis.grammarIssues.map((issue, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <TriangleAlert
                  className="mt-0.5 size-4 shrink-0 text-warning"
                  aria-hidden
                />
                <span>
                  <span className="font-medium">{issue.text}</span>
                  <span className="block text-muted-foreground">
                    {issue.suggestion}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <AlignLeft className="size-3.5" aria-hidden />
            Formatting suggestions
          </p>
          <ul className="space-y-1.5">
            {analysis.formattingSuggestions.map((tip, i) => (
              <li key={i} className="text-sm text-foreground/90">
                • {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionCard>
  );
}
