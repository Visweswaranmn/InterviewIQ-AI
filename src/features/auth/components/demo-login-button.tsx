import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { DEMO_ACCOUNT } from '@/constants/demo';
import { getErrorMessage } from '@/services/api/errors';
import { Button } from '@/components/ui/button';
import { toast } from '@/store/toast-store';
import { useLogin } from '../hooks/use-auth-mutations';

// One-click sign-in to the seeded demo account, on both the login and register
// screens. Signs in for real — same mutation the form uses — rather than just
// prefilling the fields, so there's nothing left to click.
export function DemoLoginButton() {
  const login = useLogin();
  const navigate = useNavigate();

  const signInAsDemo = async () => {
    try {
      await login.mutateAsync({
        email: DEMO_ACCOUNT.email,
        password: DEMO_ACCOUNT.password,
        rememberMe: true,
      });
      navigate(ROUTES.dashboard, { replace: true });
    } catch (error) {
      toast.error("Couldn't start the demo", {
        description: getErrorMessage(error),
      });
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={signInAsDemo}
        isLoading={login.isPending}
      >
        <Sparkles aria-hidden />
        Demo login
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Skip signing up — explore the full app with sample data.
      </p>
    </div>
  );
}
