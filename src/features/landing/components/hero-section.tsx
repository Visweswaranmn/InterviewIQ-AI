import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ROUTES } from '@/constants/routes';
import { Container } from '@/components/ui/container';
import { buttonVariants } from '@/components/ui/button';
import { STATS } from '@/features/landing/data';
import { AppPreview } from './app-preview';

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
  };
  const item = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  return (
    <section className="relative overflow-hidden">
      {/* Layered background: grid + radial glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[-10%] -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />

      <Container className="py-20 sm:py-28">
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <motion.a
            variants={item}
            href="#features"
            className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground shadow-sm transition-colors hover:text-foreground"
          >
            <Sparkles className="size-4 text-primary" aria-hidden />
            AI-powered interview prep, end to end
          </motion.a>

          <motion.h1
            variants={item}
            className="text-balance text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Master interviews with an AI that actually{' '}
            <span className="bg-gradient-to-r from-primary to-chart-5 bg-clip-text text-transparent">
              prepares you
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground"
          >
            Analyze your resume, beat the ATS, and practice realistic mock
            interviews by text or voice — with scored feedback and a learning
            plan that turns your weak spots into offers.
          </motion.p>

          <motion.div
            variants={item}
            className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
          >
            <Link
              to={ROUTES.register}
              className={buttonVariants({ size: 'lg', className: 'w-full sm:w-auto' })}
            >
              Start practicing free
              <ArrowRight aria-hidden />
            </Link>
            <a
              href="#how-it-works"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'w-full sm:w-auto',
              })}
            >
              <PlayCircle aria-hidden />
              See how it works
            </a>
          </motion.div>

          <motion.p variants={item} className="mt-4 text-sm text-muted-foreground">
            No credit card required · Free forever plan
          </motion.p>
        </motion.div>

        {/* Product preview */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-16 max-w-4xl"
        >
          <AppPreview />
        </motion.div>

        {/* Stat strip */}
        <dl className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block text-3xl font-bold tracking-tight">
                  {stat.value}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
