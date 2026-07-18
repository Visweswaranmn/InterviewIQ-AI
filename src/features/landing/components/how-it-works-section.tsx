import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/motion/reveal';
import { STEPS } from '@/features/landing/data';
import { SectionHeading } from './section-heading';
import { AppPreview } from './app-preview';

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y bg-muted/30 py-20 sm:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="Go from resume to ready in four steps"
          description="A guided loop that compounds — each session sharpens the next."
        />

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
          <ol className="relative space-y-8">
            {/* Vertical connector line behind the step markers */}
            <span
              className="absolute bottom-4 left-[18px] top-4 w-px bg-border"
              aria-hidden
            />
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.08}>
                <div className="relative flex gap-5">
                  <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm">
                    {index + 1}
                  </span>
                  <div className="pt-1">
                    <h3 className="text-base font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="lg:pl-8" delay={0.1}>
            <AppPreview />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
