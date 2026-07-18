import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Container } from '@/components/ui/container';
import { UserMenu } from './user-menu';

/**
 * Shell for the authenticated app: a sticky top bar with branding and account
 * controls, wrapping the routed page content. As feature modules land, a
 * navigation sidebar will slot in alongside this bar.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <header className="glass sticky top-0 z-40 border-b">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </Container>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
