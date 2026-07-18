import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/motion/reveal';
import { Accordion, AccordionItem } from '@/components/ui/accordion';
import { FAQS } from '@/features/landing/data';
import { SectionHeading } from './section-heading';

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="FAQ"
          title="Questions, answered"
          description="Everything you might want to know before you start practicing."
        />

        <Reveal className="mx-auto mt-12 max-w-2xl">
          <Accordion defaultOpenId={FAQS[0]?.id}>
            {FAQS.map((faq) => (
              <AccordionItem key={faq.id} id={faq.id} question={faq.question}>
                {faq.answer}
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </Container>
    </section>
  );
}
