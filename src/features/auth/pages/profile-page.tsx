import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { getErrorMessage } from '@/services/api/errors';
import { Container } from '@/components/ui/container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { toast } from '@/store/toast-store';
import { useCurrentUser } from '../hooks/use-auth';
import {
  useChangePassword,
  useUpdateProfile,
} from '../hooks/use-auth-mutations';
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordValues,
  type UpdateProfileValues,
} from '../schemas';
import { applyFieldErrors } from '../utils';

export function ProfilePage() {
  const user = useCurrentUser();

  if (!user) return null;

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <title>Profile · InterviewIQ AI</title>

      <header className="mb-8 flex items-center gap-4">
        <Avatar name={user.name} color={user.avatarColor} size="lg" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{user.name}</h1>
          <p className="text-sm text-muted-foreground">
            {user.email} · Member since{' '}
            {format(new Date(user.createdAt), 'MMMM yyyy')}
          </p>
        </div>
      </header>

      <div className="space-y-6">
        <ProfileDetailsCard />
        <ChangePasswordCard />
      </div>
    </Container>
  );
}

function ProfileDetailsCard() {
  const user = useCurrentUser();
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    values: { name: user?.name ?? '', headline: user?.headline ?? '' },
  });

  const onSubmit = handleSubmit(async (data) => {
    try {
      await updateProfile.mutateAsync(data);
      toast.success('Profile updated');
    } catch (error) {
      if (!applyFieldErrors(error, setError)) {
        toast.error('Could not update profile', {
          description: getErrorMessage(error),
        });
      }
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile details</CardTitle>
        <CardDescription>
          Update how your name and headline appear across the app.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <TextField
            label="Full name"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <TextField
            label="Headline"
            placeholder="e.g. Aspiring Senior Frontend Engineer"
            description="A short line about the role you're targeting."
            error={errors.headline?.message}
            {...register('headline')}
          />
          <TextField
            label="Email"
            type="email"
            value={user?.email ?? ''}
            disabled
            description="Email changes aren't supported in this demo."
            readOnly
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ChangePasswordCard() {
  const changePassword = useChangePassword();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password changed');
      reset();
    } catch (error) {
      if (!applyFieldErrors(error, setError)) {
        toast.error('Could not change password', {
          description: getErrorMessage(error),
        });
      }
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>
          For your security, choose a password you don't use elsewhere.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <TextField
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            description="Use 8+ characters with a mix of letters and numbers."
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          <TextField
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={isSubmitting}>
              Update password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
