import { createId } from '@/lib/utils';
import type {
  CompanyType,
  ExperienceLevel,
  QuestionCategory,
  QuestionConfig,
  QuestionSetContent,
} from '@/types/question';

interface Ctx {
  role: string;
  skill: string;
  company: string;
  level: string;
}

type Template = (ctx: Ctx) => { question: string; hint: string };

const COMPANY_PHRASE: Record<CompanyType, string> = {
  any: 'a product team',
  startup: 'a fast-moving startup',
  enterprise: 'a large enterprise',
  bigtech: 'a big tech company',
  agency: 'a client agency',
};

const LEVEL_PHRASE: Record<ExperienceLevel, string> = {
  entry: 'entry-level',
  mid: 'mid-level',
  senior: 'senior',
  lead: 'lead/staff',
};

const TEMPLATES: Record<QuestionCategory, Template[]> = {
  behavioral: [
    () => ({
      question: 'Tell me about a time you had a conflict with a teammate. How did you resolve it?',
      hint: 'Use the STAR method; focus on communication, empathy, and the outcome.',
    }),
    () => ({
      question: 'Describe a situation where you missed a deadline. What happened and what did you learn?',
      hint: 'Own the miss, explain the root cause, and highlight the process change you made.',
    }),
    (c) => ({
      question: `Tell me about a project you're most proud of as a ${c.level} ${c.role}.`,
      hint: 'Cover your specific contribution, the impact, and what made it challenging.',
    }),
    () => ({
      question: 'Give an example of a time you received difficult feedback. How did you respond?',
      hint: 'Show self-awareness and a concrete change you made afterward.',
    }),
    () => ({
      question: 'Describe a time you had to make a decision with incomplete information.',
      hint: 'Explain how you weighed trade-offs and de-risked the decision.',
    }),
    () => ({
      question: 'Tell me about a time you disagreed with your manager. How did you handle it?',
      hint: 'Demonstrate respectful disagreement backed by data, and a good outcome.',
    }),
  ],
  technical: [
    (c) => ({
      question: `Explain how ${c.skill} works under the hood and when you'd choose it.`,
      hint: `Show depth on ${c.skill}: mechanics, trade-offs, and a real use case.`,
    }),
    (c) => ({
      question: `Walk me through how you'd debug a performance issue in a ${c.skill} application.`,
      hint: 'Describe measuring first, isolating the bottleneck, then fixing and verifying.',
    }),
    (c) => ({
      question: `What are the trade-offs of ${c.skill} versus alternatives you've used?`,
      hint: 'Compare concretely — performance, DX, ecosystem, and when each wins.',
    }),
    (c) => ({
      question: `How would you design the architecture for a feature using ${c.skill} at ${c.company}?`,
      hint: 'Cover components, data flow, scaling, and failure handling.',
    }),
    (c) => ({
      question: `How do you ensure code quality and testing when working with ${c.skill}?`,
      hint: 'Mention testing strategy, reviews, CI, and guarding against regressions.',
    }),
    (c) => ({
      question: `Describe a tricky bug you fixed in ${c.skill} and how you diagnosed it.`,
      hint: 'Walk through your hypothesis, tools used, and the root cause.',
    }),
  ],
  situational: [
    () => ({
      question: 'Production is down during peak traffic. Walk me through your first 15 minutes.',
      hint: 'Triage, communicate, mitigate, then root-cause — stabilize before fixing.',
    }),
    () => ({
      question: 'A stakeholder requests a feature that will introduce significant tech debt. How do you handle it?',
      hint: 'Balance business value against long-term cost; propose alternatives.',
    }),
    () => ({
      question: 'You inherit a legacy codebase with no tests. How do you approach making changes safely?',
      hint: 'Add characterization tests, change in small steps, and refactor incrementally.',
    }),
    () => ({
      question: 'Two high-priority tasks compete for the same deadline. How do you decide?',
      hint: 'Clarify impact and dependencies, then communicate trade-offs to stakeholders.',
    }),
    (c) => ({
      question: `A teammate's pull request has a subtle design flaw the day before a ${c.company} launch. What do you do?`,
      hint: 'Weigh risk vs. timing; give kind, specific feedback and a path forward.',
    }),
  ],
  coding: [
    () => ({
      question: 'Given an array of integers, find two numbers that sum to a target. Discuss time and space trade-offs.',
      hint: 'Brute force O(n²) vs. a hash map O(n); mention edge cases.',
    }),
    () => ({
      question: 'Detect whether a linked list has a cycle. What is your approach and its complexity?',
      hint: "Floyd's tortoise-and-hare; O(n) time, O(1) space.",
    }),
    () => ({
      question: 'Find the longest substring without repeating characters in a string.',
      hint: 'Sliding window with a set/map; track the window boundaries.',
    }),
    () => ({
      question: 'Design an LRU cache. What data structures back it and why?',
      hint: 'Hash map + doubly linked list for O(1) get/put; explain eviction.',
    }),
    () => ({
      question: 'Reverse a linked list both iteratively and recursively. Compare the two.',
      hint: 'Discuss pointer manipulation, and recursion depth/stack trade-offs.',
    }),
    () => ({
      question: 'Design a function to check if two strings are anagrams. Optimize it.',
      hint: 'Count characters in O(n); discuss Unicode and case considerations.',
    }),
  ],
  leadership: [
    () => ({
      question: 'How do you mentor junior engineers and help them grow?',
      hint: 'Give concrete examples: pairing, feedback loops, stretch work, and outcomes.',
    }),
    (c) => ({
      question: `How would you drive alignment on a technical decision across teams at ${c.company}?`,
      hint: 'Show structured decision-making, written proposals, and stakeholder buy-in.',
    }),
    () => ({
      question: 'Describe how you handle an underperforming team member.',
      hint: 'Diagnose root cause, set clear expectations, support, and follow through.',
    }),
    () => ({
      question: 'Tell me about a time you influenced an outcome without formal authority.',
      hint: 'Highlight relationships, data-driven persuasion, and the result.',
    }),
    () => ({
      question: 'How do you balance delivery pressure with your team’s well-being?',
      hint: 'Discuss sustainable pace, prioritization, and protecting focus time.',
    }),
  ],
};

/** Deterministic PRNG (mulberry32) so a given seed reproduces the same set. */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(rng: () => number, items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

/**
 * Generate an interview question set from a config. Deterministic for a given
 * `seed` (used in tests); the handler passes a random seed so "regenerate"
 * yields fresh questions. Templates are drawn from a shuffled bank per category
 * to avoid repeats within a set.
 */
export function generateQuestionsHeuristic(
  config: QuestionConfig,
  seed = Date.now(),
): QuestionSetContent {
  const rng = makeRng(seed);
  const categories =
    config.categories.length > 0 ? config.categories : (['behavioral'] as const);

  const banks = new Map<QuestionCategory, Template[]>();
  const cursor = new Map<QuestionCategory, number>();
  const nextTemplate = (category: QuestionCategory): Template => {
    if (!banks.has(category)) {
      banks.set(category, shuffle(rng, TEMPLATES[category]));
      cursor.set(category, 0);
    }
    const bank = banks.get(category)!;
    const index = cursor.get(category)!;
    cursor.set(category, index + 1);
    return bank[index % bank.length]!;
  };

  const skills =
    config.skills.length > 0 ? config.skills : ['your core tech stack'];
  const company = COMPANY_PHRASE[config.companyType];
  const level = LEVEL_PHRASE[config.experienceLevel];
  const role = config.role.trim() || 'the role';

  const questions = Array.from({ length: config.count }, (_, i) => {
    const category = categories[i % categories.length]!;
    const skill = skills[Math.floor(rng() * skills.length)]!;
    const { question, hint } = nextTemplate(category)({ role, skill, company, level });
    return {
      id: createId('q'),
      category,
      difficulty: config.difficulty,
      question,
      hint,
    };
  });

  return { questions };
}
