import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Alert } from '@/components/ui/alert';
import { toast } from '@/store/toast-store';
import { resetPasswordSchema, type ResetPasswordValues } from '../schemas';
import { useResetPassword } from '../hooks/use-auth-mutations';
import { AuthHeader } from '../components/auth-header';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const resetPassword = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  // Guard: a reset link must carry a token.
  if (!token) {
    return (
      <>
        <title>Invalid reset link · InterviewIQ AI</title>
        <AuthHeader
          title="Invalid reset link"
          subtitle="This link is missing its reset token or has already been used."
        />
        <Link
          to={ROUTES.forgotPassword}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Request a new link
        </Link>
      </>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    await resetPassword.mutateAsync(
      { token, password: values.password },
      {
        onSuccess: () => {
          toast.success('Password updated', {
            description: 'You can now sign in with your new password.',
          });
          navigate(ROUTES.login, { replace: true });
        },
      },
    );
  });

  return (
    <>
      <title>Reset password · InterviewIQ AI</title>
      <AuthHeader
        title="Set a new password"
        subtitle="Choose a strong password you haven't used before."
      />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {resetPassword.isError && (
          <Alert variant="error">{getErrorMessage(resetPassword.error)}</Alert>
        )}

        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          description="Use 8+ characters with a mix of letters and numbers."
          {...register('password')}
        />
        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </>
  );
}
