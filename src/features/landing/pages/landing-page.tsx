import { APP } from '@/constants/app';
import { LandingNavbar } from '../components/landing-navbar';
import { HeroSection } from '../components/hero-section';
import { FeaturesSection } from '../components/features-section';
import { HowItWorksSection } from '../components/how-it-works-section';
import { TestimonialsSection } from '../components/testimonials-section';
import { PricingSection } from '../components/pricing-section';
import { FaqSection } from '../components/faq-section';
import { CtaSection } from '../components/cta-section';
import { LandingFooter } from '../components/landing-footer';

/**
 * Marketing landing page. Section order follows the classic SaaS narrative:
 * hook → proof → capability → process → social proof → price → objections →
 * final CTA. Document metadata is rendered inline (React 19 hoists <title>/
 * <meta> into <head>), keeping SEO tags colocated with the page.
 */
export function LandingPage() {
  return (
    <>
      <title>{`${APP.name} — ${APP.tagline}`}</title>
      <meta name="description" content={APP.description} />
      <link rel="canonical" href={APP.url} />

      <div className="flex min-h-screen flex-col">
        <LandingNavbar />
        <main id="main" className="flex-1">
          <HeroSection />
          <FeaturesSection />
          <HowItWorksSection />
          <TestimonialsSection />
          <PricingSection />
          <FaqSection />
          <CtaSection />
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
