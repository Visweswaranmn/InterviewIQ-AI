import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from './landing-page';
import { PRICING, FAQS } from '../data';

function renderLanding() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );
}

describe('LandingPage', () => {
  it('renders a single H1 with the value proposition', () => {
    renderLanding();
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/master interviews/i);
  });

  it('exposes primary conversion links to register', () => {
    renderLanding();
    const registerLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href') === '/register');
    expect(registerLinks.length).toBeGreaterThan(0);
  });

  it('renders every pricing tier', () => {
    renderLanding();
    const pricing = document.getElementById('pricing');
    expect(pricing).not.toBeNull();
    for (const tier of PRICING) {
      expect(
        within(pricing as HTMLElement).getByText(tier.name),
      ).toBeInTheDocument();
    }
  });

  it('renders all FAQ questions', () => {
    renderLanding();
    for (const faq of FAQS) {
      expect(screen.getByText(faq.question)).toBeInTheDocument();
    }
  });

  it('has a skip-friendly main landmark', () => {
    renderLanding();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });
});
