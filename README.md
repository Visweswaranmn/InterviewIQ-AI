<div align="center">

# InterviewIQ AI

### Master Interviews with AI

An AI-powered interview preparation platform — analyze your resume, beat the ATS,
practice realistic mock interviews by text or voice, and get scored feedback with a
personalized learning plan.

</div>

---

## ✨ Overview

InterviewIQ AI helps candidates prepare end-to-end for job interviews:

- **Resume analysis & ATS scoring** — understand how recruiters and tracking systems read your resume.
- **AI question generation** — role- and level-specific behavioral, technical, and situational questions.
- **Mock interviews** — adaptive text and voice sessions with an AI interviewer that keeps context.
- **Scored feedback** — communication, technical accuracy, and confidence, with a plan to improve.
- **Learning plans & analytics** — turn weak areas into a trackable roadmap.

> **Build status:** Complete. **Foundation** and all **13 modules** (Landing
> Page, Authentication, Resume Upload & Management, AI Resume Analysis, ATS
> Resume Score, AI Question Generator, AI Mock Interview, Voice Interview, AI
> Feedback, Learning Plan, Analytics Dashboard, Notifications, Settings) are
> implemented. See the [roadmap](#-module-roadmap).

### Try it

The mock backend seeds a demo account on first load:

- **Email:** `demo@interviewiq.ai`
- **Password:** `demo1234`

Or register a new account — everything persists in your browser via the mock
service worker. The "Try the demo account" button on the login page fills these
credentials for you.

## 🛠 Tech Stack

| Area | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 (token-based design system) |
| Routing | React Router 7 (lazy-loaded routes) |
| Server state | TanStack Query |
| Client state | Zustand |
| Forms & validation | React Hook Form + Zod |
| Animation | Motion (Framer Motion successor) |
| Icons | Lucide |
| Charts | Recharts |
| AI | Provider abstraction — **Gemini** (default) / OpenAI, with a keyless **mock** fallback |
| Testing | Vitest + Testing Library |

## 🚀 Getting Started

### Prerequisites

- **Node.js ≥ 20** (developed on Node 24)
- **npm ≥ 10**

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional — the app runs keyless with mock AI)
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

The app runs at **http://localhost:5173**.

> Without an AI API key the app transparently uses a deterministic **mock AI
> provider**, so every feature is fully demoable out of the box. Add a
> `VITE_GEMINI_API_KEY` to `.env.local` to switch to live Gemini responses.

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run oxlint |
| `npm run typecheck` | Run the TypeScript compiler (no emit) |
| `npm run test` | Run the test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with a coverage report |
| `npm run format` | Format the codebase with Prettier |

## 📁 Project Structure

A **feature-based architecture** — each feature owns its UI, hooks, and data,
while cross-cutting primitives live in shared folders.

```
src/
├── app/                  # App wiring: providers, router, query client
├── assets/               # Static assets
├── components/           # Shared, feature-agnostic components
│   ├── ui/               # Design-system primitives (Button, Card, Badge, …)
│   ├── brand/            # Logo and brand marks
│   ├── theme/            # Theme provider + toggle
│   ├── motion/           # Reusable animation wrappers
│   ├── feedback/         # Loaders and status UI
│   └── error-boundary.tsx
├── constants/            # App metadata, route table
├── features/             # Feature modules
│   ├── landing/          #   Module 1 — marketing landing page
│   ├── auth/             #   Module 2 — authentication
│   │   ├── api/          #     Typed endpoint wrappers
│   │   ├── components/   #     Layouts, route guards, form headers
│   │   ├── hooks/        #     Mutations, selectors, session sync
│   │   ├── pages/        #     Login / register / reset / profile
│   │   ├── store/        #     Zustand session store (persisted)
│   │   └── schemas.ts    #     Zod form schemas
│   ├── resumes/          #   Module 3 — resume upload & management
│   │   ├── api/          #     Resume endpoint wrappers
│   │   ├── components/   #     Dropzone, cards, preview/history modals
│   │   ├── hooks/        #     Resume queries & mutations
│   │   ├── lib/          #     Download helper
│   │   └── pages/        #     Resume manager page
│   ├── analysis/         #   Module 4 — AI resume analysis
│   │   ├── api/          #     Analysis endpoint wrappers
│   │   ├── components/   #     Report, score cards, states
│   │   ├── hooks/        #     Analysis query + run mutation
│   │   └── pages/        #     Analysis page
│   ├── ats/              #   Module 5 — ATS resume score
│   │   ├── api/          #     ATS endpoint wrappers
│   │   ├── components/   #     Report, radar chart, checklist
│   │   ├── hooks/        #     ATS query + generate/toggle mutations
│   │   └── pages/        #     ATS score page
│   ├── questions/        #   Module 6 — AI question generator
│   │   ├── api/          #     Question + bookmark wrappers
│   │   ├── components/   #     Config form, question card, badges
│   │   ├── hooks/        #     Generate + bookmark mutations
│   │   └── pages/        #     Generator + saved questions
│   ├── interview/        #   Module 7 — AI mock interview
│   │   ├── api/          #     Turn + session wrappers
│   │   ├── components/   #     Chat, typewriter, header, summary
│   │   ├── hooks/        #     Interview orchestration + history
│   │   ├── store/        #     Ephemeral active-session store
│   │   └── pages/        #     Interview + review
│   ├── voice/            #   Module 8 — voice interview
│   │   ├── hooks/        #     Speech synthesis / recognition / recorder
│   │   ├── components/   #     Voice answer panel
│   │   └── pages/        #     Voice interview
│   ├── feedback/         #   Module 9 — AI feedback
│   │   ├── api/          #     Feedback endpoint wrappers
│   │   ├── components/   #     Report, radar, section
│   │   └── hooks/        #     Feedback query + generate mutation
│   ├── learning/         #   Module 10 — learning plan
│   │   ├── api/          #     Plan endpoint wrappers
│   │   ├── components/   #     Setup form, weekly sections, tasks
│   │   ├── hooks/        #     Plan query + generate/toggle mutations
│   │   └── pages/        #     Learning plan page
│   ├── dashboard/        #   Module 11 — analytics dashboard (app home)
│   │   ├── api/          #     Analytics summary wrapper
│   │   ├── components/   #     Stat tiles, charts, activity, achievements
│   │   ├── hooks/        #     Summary query (shared invalidation key)
│   │   └── pages/        #     Dashboard page
│   ├── notifications/    #   Module 12 — notification center
│   │   ├── api/          #     Notifications endpoint wrappers
│   │   ├── components/   #     Notification bell + panel
│   │   └── hooks/        #     Polling query + mark-read mutations
│   ├── settings/         #   Module 13 — settings
│   │   ├── api/          #     Settings endpoint wrappers
│   │   ├── components/   #     Appearance, language, notifications,
│   │   │                 #     account, security, danger-zone cards
│   │   └── hooks/        #     Settings query/mutations, date-locale hook
│   └── errors/           #   404 / error pages
├── lib/                  # Utilities (cn, env validation, locale, helpers)
├── services/             # Cross-feature services
│   ├── ai/               #   AI provider abstraction (Gemini / mock)
│   ├── api/              #   Typed HTTP client + error model
│   └── mock/             #   MSW handlers, JWT, hashing, db, analysis engine
├── store/                # Global Zustand stores (theme, toasts)
├── styles/               # Global styles (imported via index.css)
├── test/                 # Test setup and helpers
├── types/                # Shared/ambient types
├── App.tsx               # Root composition
└── main.tsx              # Entry point
```

## 🎨 Design System

The UI is driven by a **token-based design system** defined in
[`src/index.css`](src/index.css):

- **Semantic color tokens** (`--background`, `--primary`, `--muted-foreground`, …)
  expressed as HSL channels, mapped into Tailwind via `@theme`.
- **Full light & dark themes** — a no-flash inline script in `index.html` applies
  the stored theme before first paint; the OS preference is followed by default.
- **8px spacing system**, consistent radii, and a tiered shadow scale.
- **Accessibility built in** — visible focus rings, `prefers-reduced-motion`
  support, semantic landmarks, and AA-contrast color pairs.

## 🔐 Environment Variables

All browser-exposed variables are prefixed `VITE_` and validated at startup with
Zod (see [`src/lib/env.ts`](src/lib/env.ts)). A misconfigured `.env` fails loudly.

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_AI_PROVIDER` | `gemini` | AI provider: `gemini` \| `openai` \| `mock` |
| `VITE_GEMINI_API_KEY` | – | Google Gemini API key (enables live AI) |
| `VITE_GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model id |
| `VITE_OPENAI_API_KEY` | – | OpenAI API key (alternative provider) |
| `VITE_OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model id |
| `VITE_API_LATENCY_MS` | `600` | Simulated latency for the mock backend |

## 🧭 Module Roadmap

| # | Module | Status |
| --- | --- | --- |
| — | Foundation (tooling, design system, app shell) | ✅ Complete |
| 1 | Landing Page | ✅ Complete |
| 2 | Authentication | ✅ Complete |
| 3 | Resume Upload | ✅ Complete |
| 4 | AI Resume Analysis | ✅ Complete |
| 5 | ATS Resume Score | ✅ Complete |
| 6 | AI Question Generator | ✅ Complete |
| 7 | AI Mock Interview | ✅ Complete |
| 8 | Voice Interview | ✅ Complete |
| 9 | AI Feedback | ✅ Complete |
| 10 | Learning Plan | ✅ Complete |
| 11 | Analytics Dashboard | ✅ Complete |
| 12 | Notifications | ✅ Complete |
| 13 | Settings | ✅ Complete |

## 🚢 Deployment

The app is a static SPA and deploys to any static host (Vercel, Netlify, Cloudflare Pages, …).

```bash
npm run build      # outputs to dist/
npm run preview    # sanity-check the build locally
```

**Notes for SPA hosting:**

- Configure a catch-all rewrite to `index.html` so client-side routes resolve on refresh.
- Set production `VITE_*` environment variables in your host's dashboard.

## 🧪 Testing

Tests run on **Vitest** with **Testing Library** and a jsdom environment.
Setup (jest-dom matchers, `matchMedia` and `IntersectionObserver` stubs) lives in
[`src/test/setup.ts`](src/test/setup.ts).

```bash
npm run test           # single run
npm run test:coverage  # with coverage
```

## 📄 License

Private, unpublished project.
