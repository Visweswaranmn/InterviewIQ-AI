import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, User as UserIcon } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { Avatar } from '@/components/ui/avatar';
import {
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
} from '@/components/ui/dropdown-menu';
import { useCurrentUser } from '@/features/auth/hooks/use-auth';
import { useLogout } from '@/features/auth/hooks/use-auth-mutations';
import { toast } from '@/store/toast-store';

/** Account dropdown in the app top bar. */
export function UserMenu() {
  const user = useCurrentUser();
  const logout = useLogout();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    toast.success('Signed out', { description: 'See you next session.' });
    navigate(ROUTES.home);
  };

  return (
    <DropdownMenu
      trigger={(open) => (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar name={user.name} color={user.avatarColor} size="sm" />
          <span className="hidden text-sm font-medium sm:block">{user.name}</span>
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="border-b px-3 py-2.5">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <div className="pt-1">
            <DropdownItem
              icon={<UserIcon />}
              onSelect={() => {
                close();
                navigate(ROUTES.profile);
              }}
            >
              Profile
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem
              icon={<LogOut />}
              destructive
              onSelect={() => {
                close();
                handleLogout();
              }}
            >
              Sign out
            </DropdownItem>
          </div>
        </>
      )}
    </DropdownMenu>
  );
}
