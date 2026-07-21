import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { FEEDBACK_DIMENSION_META, type FeedbackContent } from '@/types/feedback';

/** Radar overview of the seven feedback dimensions (theme-aware colors). */
export function FeedbackRadar({
  dimensions,
}: {
  dimensions: FeedbackContent['dimensions'];
}) {
  const data = FEEDBACK_DIMENSION_META.map(({ key, label }) => ({
    label,
    score: dimensions[key].score,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} outerRadius="68%">
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis
          dataKey="label"
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
        />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          name="Score"
          dataKey="score"
          stroke="hsl(var(--chart-2))"
          fill="hsl(var(--chart-2))"
          fillOpacity={0.25}
          strokeWidth={2}
          isAnimationActive={false}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
