import {
  BarChart3,
  Bot,
  FileSearch,
  Gauge,
  GraduationCap,
  Mic,
  MessageSquareText,
  Sparkles,
  Target,
  type LucideIcon,
} from 'lucide-react';

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface Step {
  title: string;
  description: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

export interface PricingTier {
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export const STATS: { value: string; label: string }[] = [
  { value: '94%', label: 'Interview confidence gain' },
  { value: '12k+', label: 'Mock interviews run' },
  { value: '4.9/5', label: 'Average user rating' },
  { value: '38%', label: 'More callbacks reported' },
];

export const FEATURES: Feature[] = [
  {
    icon: FileSearch,
    title: 'AI Resume Analysis',
    description:
      'Get a deep read of your resume — strengths, gaps, grammar, and formatting — with concrete rewrite suggestions.',
  },
  {
    icon: Gauge,
    title: 'ATS Compatibility Score',
    description:
      'See exactly how applicant tracking systems parse your resume, with keyword and skills-match breakdowns.',
  },
  {
    icon: MessageSquareText,
    title: 'AI Question Generator',
    description:
      'Generate role-specific behavioral, technical, and situational questions tuned to your experience level.',
  },
  {
    icon: Bot,
    title: 'Realtime Mock Interviews',
    description:
      'Practice with an adaptive AI interviewer that remembers context and follows up like the real thing.',
  },
  {
    icon: Mic,
    title: 'Voice Interviews',
    description:
      'Answer out loud with speech-to-text and natural voice playback to rehearse tone, pace, and clarity.',
  },
  {
    icon: Sparkles,
    title: 'Actionable Feedback',
    description:
      'Scored feedback on communication, technical accuracy, and confidence — plus a plan to improve each.',
  },
  {
    icon: GraduationCap,
    title: 'Personalized Learning Plans',
    description:
      'Turn your weak areas into a daily roadmap with goals, topics, and progress you can actually track.',
  },
  {
    icon: BarChart3,
    title: 'Progress Analytics',
    description:
      'Track performance trends, skill growth, and completion rates across every session in one dashboard.',
  },
  {
    icon: Target,
    title: 'Weak-Area Targeting',
    description:
      'The platform surfaces where you consistently lose points and focuses your practice where it counts.',
  },
];

export const STEPS: Step[] = [
  {
    title: 'Upload your resume',
    description:
      'Drop in a PDF or DOCX. We parse it instantly and pull out your skills, experience, and highlights.',
  },
  {
    title: 'Analyze & optimize',
    description:
      'Get your ATS score and AI analysis, then apply targeted fixes to stand out to recruiters and bots alike.',
  },
  {
    title: 'Practice with AI',
    description:
      'Run tailored mock interviews by text or voice, with an interviewer that adapts to your answers.',
  },
  {
    title: 'Improve & track',
    description:
      'Review scored feedback, follow your learning plan, and watch your readiness climb week over week.',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "The mock interviews felt shockingly real. By my third session I stopped rambling and started answering with structure. Landed the offer.",
    name: 'Priya Sharma',
    role: 'Frontend Engineer, fintech',
    initials: 'PS',
  },
  {
    quote:
      'The ATS score was a wake-up call — my resume was getting filtered before a human ever saw it. Fixed the keywords and callbacks tripled.',
    name: 'Marcus Reed',
    role: 'Product Manager',
    initials: 'MR',
  },
  {
    quote:
      'Voice practice is the killer feature. Hearing my own filler words back was humbling, and the feedback told me exactly what to cut.',
    name: 'Aisha Bello',
    role: 'Data Scientist',
    initials: 'AB',
  },
  {
    quote:
      'I used the learning plan to prep for system design in two weeks. Daily tasks kept me honest instead of doom-scrolling job boards.',
    name: 'Daniel Kim',
    role: 'Senior Backend Engineer',
    initials: 'DK',
  },
  {
    quote:
      'As a career switcher I had no idea what to expect. The behavioral question bank alone was worth it — I walked in genuinely prepared.',
    name: 'Elena Rossi',
    role: 'UX Designer',
    initials: 'ER',
  },
  {
    quote:
      'Clean, fast, and actually useful. It feels like a tool built by people who have sat on both sides of the interview table.',
    name: 'Tom Fischer',
    role: 'Engineering Manager',
    initials: 'TF',
  },
];

export const PRICING: PricingTier[] = [
  {
    name: 'Starter',
    price: '$0',
    cadence: 'forever',
    description: 'Everything you need to test the waters and prep for your next round.',
    features: [
      '3 resume analyses per month',
      'ATS score with keyword report',
      '10 AI-generated questions / day',
      '2 text mock interviews / month',
      'Basic progress dashboard',
    ],
    cta: 'Start free',
  },
  {
    name: 'Pro',
    price: '$19',
    cadence: 'per month',
    description: 'For active job seekers who want unlimited, serious practice.',
    features: [
      'Unlimited resume analyses',
      'Unlimited mock interviews',
      'Voice interviews with playback',
      'Detailed AI feedback reports',
      'Personalized learning plans',
      'Full analytics & trends',
    ],
    cta: 'Start 7-day trial',
    featured: true,
  },
  {
    name: 'Teams',
    price: 'Custom',
    cadence: 'contact us',
    description: 'For bootcamps and career centers coaching many candidates.',
    features: [
      'Everything in Pro',
      'Cohort management',
      'Shared question libraries',
      'Progress reporting for coaches',
      'SSO & priority support',
    ],
    cta: 'Talk to sales',
  },
];

export const FAQS: Faq[] = [
  {
    id: 'accuracy',
    question: 'How realistic are the AI mock interviews?',
    answer:
      'The interviewer adapts to your role, experience level, and previous answers, asking natural follow-ups just like a human would. It maintains context across the whole session so the conversation flows instead of feeling like a quiz.',
  },
  {
    id: 'data',
    question: 'What happens to my resume and interview data?',
    answer:
      'Your data stays yours. Resumes and transcripts are used only to generate your analysis and feedback, and you can delete everything from Settings at any time.',
  },
  {
    id: 'ats',
    question: 'Is the ATS score reliable?',
    answer:
      'We model the parsing and ranking heuristics common to major applicant tracking systems — keyword coverage, skills and experience matching, and formatting readability — so you can fix issues before a recruiter ever sees your resume.',
  },
  {
    id: 'formats',
    question: 'Which resume formats are supported?',
    answer:
      'You can upload PDF and DOCX files. We extract the text, structure, and key sections automatically, and keep a version history so you can compare edits over time.',
  },
  {
    id: 'cost',
    question: 'Do I need a credit card to start?',
    answer:
      'No. The Starter plan is free forever and requires no card. You only add payment details if you choose to upgrade to Pro.',
  },
];
