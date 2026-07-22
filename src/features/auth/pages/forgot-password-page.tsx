import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Alert } from '@/components/ui/alert';
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas';
import { useForgotPassword } from '../hooks/use-auth-mutations';
import { AuthHeader } from '../components/auth-header';

export function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit((values) => forgotPassword.mutate(values.email));

  // Success state: the mock echoes a reset token so the flow is fully demoable.
  if (forgotPassword.isSuccess) {
    const resetLink = `${ROUTES.resetPassword}?token=${forgotPassword.data.devResetToken}`;
    return (
      <div className="text-center">
        <title>Check your inbox · InterviewIQ AI</title>
        <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <AuthHeader
          title="Check your inbox"
          subtitle="If an account exists for that email, we've sent a link to reset your password."
        />
        <Alert variant="info" className="text-left">
          <span className="text-xs">
            <strong>Demo mode:</strong> emails aren't really sent.{' '}
            <Link
              to={resetLink}
              className="font-semibold text-primary hover:underline"
            >
              Continue to reset your password →
            </Link>
          </span>
        </Alert>
        <Link
          to={ROUTES.login}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <title>Forgot password · InterviewIQ AI</title>
      <AuthHeader
        title="Forgot password?"
        subtitle="Enter your email and we'll send you a link to reset it."
      />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {forgotPassword.isError && (
          <Alert variant="error">{getErrorMessage(forgotPassword.error)}</Alert>
        )}

        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Send reset link
        </Button>
      </form>

      <Link
        to={ROUTES.login}
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to sign in
      </Link>
    </>
  );
}
