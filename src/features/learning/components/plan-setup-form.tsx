import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles } from 'lucide-react';
import type { LearningPlanConfig } from '@/types/learning';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TagsInput } from '@/components/ui/tags-input';
import { EXPERIENCE_META } from '@/features/questions/constants';
import {
  learningPlanConfigSchema,
  type LearningPlanConfigValues,
} from '../schemas';

const FOCUS_SUGGESTIONS = [
  'System design', 'Data structures', 'Behavioral (STAR)', 'SQL',
  'Concurrency', 'APIs', 'Algorithms',
];

const DEFAULTS: LearningPlanConfigValues = {
  role: 'Software Engineer',
  experienceLevel: 'mid',
  focusAreas: [],
  durationWeeks: 2,
};

interface PlanSetupFormProps {
  onGenerate: (config: LearningPlanConfig) => void;
  isGenerating: boolean;
  submitLabel?: string;
}

export function PlanSetupForm({
  onGenerate,
  isGenerating,
  submitLabel = 'Generate my plan',
}: PlanSetupFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LearningPlanConfigValues>({
    resolver: zodResolver(learningPlanConfigSchema),
    defaultValues: DEFAULTS,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Build your learning plan</CardTitle>
        <CardDescription>
          Get a week-by-week roadmap with daily tasks. We'll also fold in weak
          areas from your recent interview feedback.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => onGenerate(values))}
          className="space-y-5"
          noValidate
        >
          <TextField
            label="Target role"
            placeholder="e.g. Senior Backend Engineer"
            error={errors.role?.message}
            {...register('role')}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="plan-experience-level">Experience level</Label>
              <Select
                id="plan-experience-level"
                options={EXPERIENCE_META}
                {...register('experienceLevel')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="plan-duration-weeks">Plan length</Label>
              <Select
                id="plan-duration-weeks"
                options={[1, 2, 3, 4].map((n) => ({
                  value: String(n),
                  label: `${n} week${n === 1 ? '' : 's'}`,
                }))}
                {...register('durationWeeks', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Focus areas (optional)</Label>
            <Controller
              control={control}
              name="focusAreas"
              render={({ field }) => (
                <TagsInput
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Add a topic to improve…"
                  suggestions={FOCUS_SUGGESTIONS}
                  aria-label="Focus areas"
                />
              )}
            />
          </div>

          <Button type="submit" size="lg" isLoading={isGenerating}>
            <Sparkles aria-hidden />
            {submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
