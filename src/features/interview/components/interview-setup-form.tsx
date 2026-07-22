import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Play } from 'lucide-react';
import type { InterviewConfig } from '@/types/interview';
import { cn } from '@/lib/utils';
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
import { CATEGORY_META, EXPERIENCE_META } from '@/features/questions/constants';
import {
  interviewConfigSchema,
  type InterviewConfigValues,
} from '../schemas';

const COUNT_OPTIONS = [3, 5, 7, 10];

const DEFAULTS: InterviewConfigValues = {
  role: 'Software Engineer',
  experienceLevel: 'mid',
  focus: ['behavioral', 'technical'],
  questionCount: 5,
};

export function InterviewSetupForm({
  onStart,
}: {
  onStart: (config: InterviewConfig) => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<InterviewConfigValues>({
    resolver: zodResolver(interviewConfigSchema),
    defaultValues: DEFAULTS,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Start a mock interview</CardTitle>
        <CardDescription>
          Practice a realistic, back-and-forth interview and get a summary at the
          end.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => onStart(values))}
          className="space-y-5"
          noValidate
        >
          <TextField
            label="Target role"
            placeholder="e.g. Senior Frontend Engineer"
            error={errors.role?.message}
            {...register('role')}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="interview-experience-level">Experience level</Label>
              <Select
                id="interview-experience-level"
                options={EXPERIENCE_META}
                {...register('experienceLevel')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="interview-question-count">Number of questions</Label>
              <Select
                id="interview-question-count"
                options={COUNT_OPTIONS.map((n) => ({
                  value: String(n),
                  label: `${n} questions`,
                }))}
                {...register('questionCount', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Focus areas</Label>
            <Controller
              control={control}
              name="focus"
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_META.map((cat) => {
                    const active = field.value.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          field.onChange(
                            active
                              ? field.value.filter((c) => c !== cat.value)
                              : [...field.value, cat.value],
                          )
                        }
                        className={cn(
                          'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                          active
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground',
                        )}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              )}
            />
            {errors.focus && (
              <p className="text-xs font-medium text-destructive">
                {errors.focus.message}
              </p>
            )}
          </div>

          <Button type="submit" size="lg">
            <Play aria-hidden />
            Start interview
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
