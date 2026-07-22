import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { buttonVariants } from '@/components/ui/button';

/** Friendly 404 shown for any unmatched route. */
export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <title>Page not found · InterviewIQ AI</title>
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="size-8" aria-hidden />
      </span>
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          404
        </p>
        <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
        <p className="max-w-md text-muted-foreground">
          The page you're looking for doesn't exist or may have been moved.
        </p>
      </div>
      <Link to={ROUTES.home} className={buttonVariants({ size: 'lg' })}>
        <Home aria-hidden />
        Back to home
      </Link>
    </main>
  );
}
