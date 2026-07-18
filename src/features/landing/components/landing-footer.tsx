import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { APP } from '@/constants/app';
import { Logo } from '@/components/brand/logo';
import {
  GitHubIcon,
  LinkedInIcon,
  XIcon,
} from '@/components/brand/social-icons';
import { Container } from '@/components/ui/container';

const FOOTER_SECTIONS = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
      { label: 'Security', href: '#' },
    ],
  },
] as const;

const SOCIALS = [
  { label: 'X (Twitter)', href: APP.social.twitter, icon: XIcon },
  { label: 'GitHub', href: APP.social.github, icon: GitHubIcon },
  { label: 'LinkedIn', href: APP.social.linkedin, icon: LinkedInIcon },
] as const;

export function LandingFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {APP.description}
            </p>
            <div className="mt-6 flex gap-2">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex size-9 items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
                >
                  <social.icon className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h3 className="text-sm font-semibold">{section.title}</h3>
              <ul className="mt-4 space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {APP.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              to={ROUTES.login}
              className="transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              to={ROUTES.register}
              className="transition-colors hover:text-foreground"
            >
              Get started
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
