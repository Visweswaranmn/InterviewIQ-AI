import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { ATS_DIMENSION_META, type AtsContent } from '@/types/ats';

/**
 * Radar overview of the five ATS dimensions. Colors come from the design-system
 * chart tokens so it stays legible in light and dark themes. The same numbers
 * are also shown as labeled bars nearby, so the chart is supplementary rather
 * than the sole source of the data.
 */
export function AtsRadarChart({ dimensions }: { dimensions: AtsContent['dimensions'] }) {
  const data = ATS_DIMENSION_META.map(({ key, label }) => ({
    label,
    score: dimensions[key].score,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis
          dataKey="label"
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
        />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          name="Score"
          dataKey="score"
          stroke="hsl(var(--chart-1))"
          fill="hsl(var(--chart-1))"
          fillOpacity={0.25}
          strokeWidth={2}
          isAnimationActive={false}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
