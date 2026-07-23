import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Alert } from '@/components/ui/alert';
import { registerSchema, type RegisterValues } from '../schemas';
import { useRegister } from '../hooks/use-auth-mutations';
import { applyFieldErrors } from '../utils';
import { AuthHeader } from '../components/auth-header';
import { DemoLoginButton } from '../components/demo-login-button';

export function RegisterPage() {
  const registerMutation = useRegister();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const rootError =
    registerMutation.error && !registerMutation.error.fieldErrors
      ? getErrorMessage(registerMutation.error)
      : null;

  const onSubmit = handleSubmit(async ({ confirmPassword: _cp, ...values }) => {
    try {
      await registerMutation.mutateAsync(values);
      navigate(ROUTES.dashboard, { replace: true });
    } catch (error) {
      applyFieldErrors(error, setError);
    }
  });

  return (
    <>
      <title>Create your account · InterviewIQ AI</title>
      <AuthHeader
        title="Create your account"
        subtitle="Start practicing in minutes — no credit card required."
      />

      <DemoLoginButton />

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">
          or create your own account
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {rootError && <Alert variant="error">{rootError}</Alert>}

        <TextField
          label="Full name"
          autoComplete="name"
          placeholder="Ada Lovelace"
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          description="Use 8+ characters with a mix of letters and numbers."
          {...register('password')}
        />
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Create account
          <ArrowRight aria-hidden />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to={ROUTES.login}
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
