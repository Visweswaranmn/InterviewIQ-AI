import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert } from '@/components/ui/alert';
import { loginSchema, type LoginValues } from '../schemas';
import { useLogin } from '../hooks/use-auth-mutations';
import { applyFieldErrors } from '../utils';
import { AuthHeader } from '../components/auth-header';

interface LocationState {
  from?: { pathname: string };
}

export function LoginPage() {
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname ?? ROUTES.dashboard;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const rootError =
    login.error && !login.error.fieldErrors
      ? getErrorMessage(login.error)
      : null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      applyFieldErrors(error, setError);
    }
  });

  const fillDemo = () => {
    setValue('email', 'demo@interviewiq.ai');
    setValue('password', 'demo1234');
  };

  return (
    <>
      <title>Sign in · InterviewIQ AI</title>
      <AuthHeader
        title="Welcome back"
        subtitle="Sign in to continue preparing for your interviews."
      />

      <Alert variant="info" className="mb-5">
        <span className="text-xs">
          <button
            type="button"
            onClick={fillDemo}
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            Try the demo account
          </button>{' '}
          — demo@interviewiq.ai / demo1234
        </span>
      </Alert>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {rootError && <Alert variant="error">{rootError}</Alert>}

        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-1.5">
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex items-center justify-between">
            <Checkbox label="Remember me" {...register('rememberMe')} />
            <Link
              to={ROUTES.forgotPassword}
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Sign in
          <ArrowRight aria-hidden />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account?{' '}
        <Link
          to={ROUTES.register}
          className="font-medium text-primary hover:underline"
        >
          Sign up free
        </Link>
      </p>
    </>
  );
}
