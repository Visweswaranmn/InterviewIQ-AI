import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles } from 'lucide-react';
import type { QuestionConfig } from '@/types/question';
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
import { TagsInput } from '@/components/ui/tags-input';
import {
  CATEGORY_META,
  COMPANY_META,
  DIFFICULTY_META,
  EXPERIENCE_META,
  QUESTION_COUNTS,
} from '../constants';
import { questionConfigSchema, type QuestionConfigValues } from '../schemas';

const SKILL_SUGGESTIONS = [
  'React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'SQL', 'System Design',
];

const DEFAULTS: QuestionConfigValues = {
  role: '',
  experienceLevel: 'mid',
  companyType: 'any',
  difficulty: 'medium',
  categories: ['behavioral', 'technical'],
  skills: [],
  count: 8,
};

interface QuestionConfigFormProps {
  onGenerate: (config: QuestionConfig) => void;
  isGenerating: boolean;
  defaultValues?: Partial<QuestionConfigValues>;
}

export function QuestionConfigForm({
  onGenerate,
  isGenerating,
  defaultValues,
}: QuestionConfigFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<QuestionConfigValues>({
    resolver: zodResolver(questionConfigSchema),
    defaultValues: { ...DEFAULTS, ...defaultValues },
  });

  const onSubmit = handleSubmit((values) => onGenerate(values));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate interview questions</CardTitle>
        <CardDescription>
          Tailor questions to the role, seniority, skills, and company you're
          targeting.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <TextField
            label="Target role"
            placeholder="e.g. Senior Frontend Engineer"
            error={errors.role?.message}
            {...register('role')}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Experience level" id="experience-level">
              <Select
                id="experience-level"
                options={EXPERIENCE_META}
                {...register('experienceLevel')}
              />
            </Field>
            <Field label="Company type" id="company-type">
              <Select id="company-type" options={COMPANY_META} {...register('companyType')} />
            </Field>
            <Field label="Difficulty" id="difficulty">
              <Select id="difficulty" options={DIFFICULTY_META} {...register('difficulty')} />
            </Field>
            <Field label="How many" id="question-count">
              <Select
                id="question-count"
                options={QUESTION_COUNTS.map((n) => ({
                  value: String(n),
                  label: `${n} questions`,
                }))}
                {...register('count', { valueAsNumber: true })}
              />
            </Field>
          </div>

          <Field label="Categories" error={errors.categories?.message}>
            <Controller
              control={control}
              name="categories"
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
          </Field>

          <Field label="Skills to emphasize (optional)">
            <Controller
              control={control}
              name="skills"
              render={({ field }) => (
                <TagsInput
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Type a skill and press Enter…"
                  suggestions={SKILL_SUGGESTIONS}
                  aria-label="Skills to emphasize"
                />
              )}
            />
          </Field>

          <Button type="submit" size="lg" isLoading={isGenerating}>
            <Sparkles aria-hidden />
            Generate questions
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  /** Pairs the label with a single form control's `id` via `htmlFor`. */
  id?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
