import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/store/auth-store';
import { useLogout } from '@/features/auth/hooks/use-auth-mutations';
import { toast } from '@/store/toast-store';

export function SecurityCard() {
  const expiresAt = useAuthStore((s) => s.expiresAt);
  const logout = useLogout();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    toast.success('Signed out', { description: 'See you next session.' });
    navigate(ROUTES.home);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
          Security
        </CardTitle>
        <CardDescription>
          Manage your password and active session.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
          <div className="flex items-center gap-2.5">
            <KeyRound className="size-4 text-muted-foreground" aria-hidden />
            <div>
              <p className="text-sm font-medium">Password</p>
              <p className="text-xs text-muted-foreground">
                Change your password from your profile.
              </p>
            </div>
          </div>
          <Link
            to={ROUTES.profile}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Change password
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
          <div>
            <p className="text-sm font-medium">This session</p>
            <p className="text-xs text-muted-foreground">
              {expiresAt
                ? `Signed in until ${format(new Date(expiresAt), "MMM d, yyyy 'at' h:mm a")}`
                : 'Session details unavailable.'}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut aria-hidden />
            Sign out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
