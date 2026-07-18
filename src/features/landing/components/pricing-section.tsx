import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/motion/reveal';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { PRICING } from '@/features/landing/data';
import { SectionHeading } from './section-heading';

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-y bg-muted/30 py-20 sm:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Pricing"
          title="Start free. Upgrade when you're in the running."
          description="Simple plans that scale with your search. No hidden fees, cancel anytime."
        />

        <div className="mx-auto mt-16 grid max-w-5xl items-stretch gap-6 lg:grid-cols-3">
          {PRICING.map((tier, index) => (
            <Reveal key={tier.name} delay={index * 0.08} className="flex">
              <article
                className={cn(
                  'relative flex w-full flex-col rounded-2xl border bg-card p-6 shadow-sm',
                  tier.featured &&
                    'border-primary/50 shadow-md ring-1 ring-primary/20 lg:-my-2 lg:py-8',
                )}
              >
                {tier.featured && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most popular
                  </Badge>
                )}

                <h3 className="text-lg font-semibold">{tier.name}</h3>
                <p className="mt-2 min-h-10 text-sm text-muted-foreground">
                  {tier.description}
                </p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight">
                    {tier.price}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {tier.cadence}
                  </span>
                </div>

                <Link
                  to={ROUTES.register}
                  className={cn(
                    buttonVariants({
                      variant: tier.featured ? 'primary' : 'outline',
                      size: 'lg',
                    }),
                    'mt-6',
                  )}
                >
                  {tier.cta}
                </Link>

                <ul className="mt-6 space-y-3 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-success"
                        aria-hidden
                      />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
