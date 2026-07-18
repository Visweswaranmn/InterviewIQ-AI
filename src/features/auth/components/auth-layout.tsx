import { Outlet } from 'react-router-dom';
import { CheckCircle2, Quote } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/theme/theme-toggle';

const HIGHLIGHTS = [
  'AI resume analysis & ATS scoring',
  'Adaptive mock interviews, text or voice',
  'Scored feedback and a learning plan',
];

/**
 * Split-screen shell for all authentication screens: a brand/marketing panel on
 * the left (hidden on small screens) and the form column on the right.
 */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-primary to-chart-5 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-10" />
        <div className="relative">
          <Logo className="text-white [&_span]:text-white" to={ROUTES.home} />
        </div>

        <div className="relative space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold leading-tight">
              Walk into your next interview genuinely prepared.
            </h2>
            <ul className="space-y-3">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-3 text-white/90">
                  <CheckCircle2 className="size-5 shrink-0" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <figure className="rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
            <Quote className="size-6 text-white/50" aria-hidden />
            <blockquote className="mt-2 text-sm leading-relaxed text-white/90">
              By my third mock session I stopped rambling and started answering
              with structure. Landed the offer.
            </blockquote>
            <figcaption className="mt-3 text-sm font-medium">
              Priya S. · Frontend Engineer
            </figcaption>
          </figure>
        </div>

        <p className="relative text-sm text-white/70">
          © {new Date().getFullYear()} InterviewIQ AI
        </p>
      </aside>

      {/* Form column */}
      <main className="relative flex w-full flex-col lg:w-1/2">
        <div className="flex items-center justify-between p-6">
          <Logo className="lg:hidden" />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-sm">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
