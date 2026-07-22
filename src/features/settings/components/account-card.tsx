import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { UserRound } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/hooks/use-auth';

export function AccountCard() {
  const user = useCurrentUser();
  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserRound className="size-4 text-muted-foreground" aria-hidden />
          Account
        </CardTitle>
        <CardDescription>
          Your name, headline, and email are managed from your profile.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} color={user.avatarColor} />
          <div>
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground">
              Member since {format(new Date(user.createdAt), 'MMMM yyyy')}
            </p>
          </div>
        </div>
        <Link to={ROUTES.profile} className={buttonVariants({ variant: 'outline' })}>
          Edit profile
        </Link>
      </CardContent>
    </Card>
  );
}
