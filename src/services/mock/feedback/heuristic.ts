import { clamp } from '@/lib/utils';
import type {
  FeedbackContent,
  FeedbackDimension,
  FeedbackDimensionKey,
  ImprovementStep,
} from '@/types/feedback';
import { FEEDBACK_DIMENSION_META } from '@/types/feedback';
import type { ChatMessage, InterviewConfig } from '@/types/interview';
import { detectSkills } from '../resume-signals';

const FILLERS = [
  'um', 'uh', 'er', 'like', 'you know', 'basically', 'actually', 'literally',
];
const HEDGES = [
  'maybe', 'i think', 'i guess', 'probably', 'not sure', 'kind of', 'sort of',
];
const TRANSITIONS = [
  'first', 'second', 'then', 'because', 'so', 'however', 'therefore',
  'for example', 'specifically', 'as a result',
];

/** Count whole-word/phrase occurrences (boundaries prevent matches inside words). */
function countOccurrences(text: string, phrases: string[]): number {
  const lower = text.toLowerCase();
  return phrases.reduce((total, phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return total + (lower.match(new RegExp(`\\b${escaped}\\b`, 'g'))?.length ?? 0);
  }, 0);
}

interface Signals {
  answerCount: number;
  avgWords: number;
  veryShort: number;
  fillerCount: number;
  hedgeCount: number;
  transitionCount: number;
  techTerms: number;
  quantifications: number;
  completion: number;
}

function computeSignals(config: InterviewConfig, messages: ChatMessage[]): Signals {
  const answers = messages
    .filter((m) => m.role === 'candidate')
    .map((m) => m.content);
  const all = answers.join('\n');
  const wordCounts = answers.map((a) =>
    a.trim() ? a.trim().split(/\s+/).length : 0,
  );
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);

  return {
    answerCount: answers.length,
    avgWords: answers.length ? totalWords / answers.length : 0,
    veryShort: wordCounts.filter((w) => w < 15).length,
    fillerCount: countOccurrences(all, FILLERS),
    hedgeCount: countOccurrences(all, HEDGES),
    transitionCount: countOccurrences(all, TRANSITIONS),
    techTerms: detectSkills(all).length,
    quantifications: (all.match(/\b\d+%|\b\d[\d,.]*\b/g) ?? []).length,
    completion: config.questionCount
      ? Math.min(answers.length / config.questionCount, 1)
      : 0,
  };
}

const round = (n: number) => Math.round(clamp(n, 0, 100));

/** Pick a qualitative band label for phrasing. */
function band(score: number): 'strong' | 'solid' | 'developing' {
  if (score >= 75) return 'strong';
  if (score >= 55) return 'solid';
  return 'developing';
}

type Scorer = (s: Signals) => FeedbackDimension;

const scorers: Record<FeedbackDimensionKey, Scorer> = {
  confidence: (s) => {
    const score = round(
      62 - s.hedgeCount * 5 + (s.avgWords >= 40 ? 10 : 0) + (s.quantifications > 0 ? 6 : 0),
    );
    const b = band(score);
    return {
      score,
      assessment:
        b === 'strong'
          ? 'You came across as confident and self-assured.'
          : b === 'solid'
            ? 'Generally confident, with a few hesitant moments.'
            : 'Hesitation and hedging undercut your confidence.',
      suggestions: [
        s.hedgeCount > 0 &&
          'Replace hedging phrases ("maybe", "I think") with definitive statements.',
        s.avgWords < 30 && 'Give a little more, so answers land with conviction.',
      ].filter(Boolean) as string[],
    };
  },
  communication: (s) => {
    const score = round(
      55 +
        Math.min(s.transitionCount * 4, 16) +
        (s.avgWords >= 40 && s.avgWords <= 150 ? 12 : s.avgWords >= 25 ? 6 : 0) -
        (s.avgWords < 15 ? 12 : 0),
    );
    return {
      score,
      assessment:
        band(score) === 'developing'
          ? 'Answers were hard to follow; add structure and signposting.'
          : 'You communicated your points clearly and logically.',
      suggestions: [
        s.transitionCount < 2 &&
          'Signpost your structure ("First…", "Because…", "As a result…").',
        'Frame stories with STAR: Situation, Task, Action, Result.',
      ].filter(Boolean) as string[],
    };
  },
  technicalAccuracy: (s) => {
    const score = round(50 + Math.min(s.techTerms * 5, 25) + Math.min(s.quantifications * 4, 12));
    return {
      score,
      assessment:
        band(score) === 'developing'
          ? 'Answers lacked technical specifics that demonstrate depth.'
          : 'You referenced relevant technologies and concrete details.',
      suggestions: [
        s.techTerms < 3 && 'Name specific tools, patterns, and technologies you used.',
        s.quantifications === 0 && 'Cite metrics and results to show real impact.',
      ].filter(Boolean) as string[],
    };
  },
  grammar: (s) => {
    const score = round(78 - Math.min(s.fillerCount * 3, 24));
    return {
      score,
      assessment:
        band(score) === 'developing'
          ? 'Frequent filler words made your speech feel unpolished.'
          : 'Your phrasing was clean and easy to follow.',
      suggestions: [
        s.fillerCount > 0 &&
          'Cut filler words ("um", "like", "you know") — pause instead.',
      ].filter(Boolean) as string[],
    };
  },
  clarity: (s) => {
    const score = round(
      62 - Math.min(s.fillerCount * 3, 18) - Math.min(s.hedgeCount * 2, 10) + (s.transitionCount > 0 ? 8 : 0),
    );
    return {
      score,
      assessment:
        band(score) === 'developing'
          ? 'Points were muddled by filler and hedging.'
          : 'Your answers were clear and to the point.',
      suggestions: [
        'Lead with your answer, then support it — avoid burying the point.',
      ],
    };
  },
  completeness: (s) => {
    const score = round(
      s.completion * 70 +
        (s.avgWords >= 40 ? 20 : s.avgWords >= 20 ? 10 : 0) -
        s.veryShort * 5,
    );
    return {
      score,
      assessment:
        band(score) === 'developing'
          ? 'Several answers were thin or left questions unfinished.'
          : 'You answered thoroughly and finished your thoughts.',
      suggestions: [
        s.completion < 1 && 'Complete every question, even briefly.',
        s.veryShort > 0 && 'Expand one-line answers with context and outcome.',
      ].filter(Boolean) as string[],
    };
  },
  professionalism: (s) => {
    const score = round(76 - Math.min(s.fillerCount * 2, 16) + (s.transitionCount > 0 ? 6 : 0));
    return {
      score,
      assessment:
        band(score) === 'developing'
          ? 'Tone drifted casual; aim for polished and composed.'
          : 'You maintained a professional, composed tone throughout.',
      suggestions: [
        'Keep a measured pace and courteous, confident tone.',
      ],
    };
  },
};

/**
 * Deterministic, multi-dimension feedback on an interview transcript. Scores
 * confidence, communication, technical accuracy, grammar, clarity, completeness,
 * and professionalism from readability and content signals in the answers.
 */
export function feedbackHeuristic(
  config: InterviewConfig,
  messages: ChatMessage[],
): FeedbackContent {
  const signals = computeSignals(config, messages);

  const dimensions = Object.fromEntries(
    FEEDBACK_DIMENSION_META.map(({ key }) => [key, scorers[key](signals)]),
  ) as FeedbackContent['dimensions'];

  const scored = FEEDBACK_DIMENSION_META.map(({ key, label }) => ({
    key,
    label,
    score: dimensions[key].score,
  }));
  const overallScore = Math.round(
    scored.reduce((sum, d) => sum + d.score, 0) / scored.length,
  );

  const sorted = [...scored].sort((a, b) => a.score - b.score);
  const weakest = sorted.slice(0, 3);
  const strongest = sorted[sorted.length - 1]!;

  const summary =
    signals.answerCount === 0
      ? 'No answers were recorded, so this feedback is limited. Complete an interview to get a full evaluation.'
      : `You scored ${overallScore}/100 overall. Your strongest area was ${strongest.label.toLowerCase()}, while ${weakest[0]!.label.toLowerCase()} needs the most work. ${
          overallScore >= 75
            ? 'This was a strong performance — a few refinements will make it excellent.'
            : overallScore >= 55
              ? 'A solid performance with clear, addressable areas to sharpen.'
              : 'There is real room to grow; focus on the plan below and re-run the interview.'
        }`;

  const improvementPlan: ImprovementStep[] = weakest.map((dim, index) => ({
    title: `Strengthen your ${dim.label.toLowerCase()}`,
    detail:
      dimensions[dim.key].suggestions[0] ??
      `Practice targeting your ${dim.label.toLowerCase()} in the next session.`,
    priority: index === 0 ? 'high' : index === 1 ? 'medium' : 'low',
  }));

  return { overallScore, summary, dimensions, improvementPlan };
}
