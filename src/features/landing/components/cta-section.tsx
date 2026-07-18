import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/motion/reveal';
import { buttonVariants } from '@/components/ui/button';

export function CtaSection() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary to-chart-5 px-6 py-16 text-center shadow-lg sm:px-16">
          {/* Decorative grid overlay */}
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-10" />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Your next interview is the one you're ready for
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-balance text-lg text-white/85">
              Join thousands of candidates preparing smarter with AI. Start free
              — no card, no catch.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={ROUTES.register}
                className={buttonVariants({
                  size: 'lg',
                  className:
                    'w-full bg-white text-primary hover:bg-white/90 sm:w-auto',
                })}
              >
                Get started free
                <ArrowRight aria-hidden />
              </Link>
              <Link
                to={ROUTES.login}
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className:
                    'w-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white sm:w-auto',
                })}
              >
                Sign in
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
