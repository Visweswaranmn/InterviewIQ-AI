import { clamp, createId } from '@/lib/utils';
import type {
  LearningPlanConfig,
  LearningPlanContent,
  LearningTask,
  TaskCategory,
  WeeklyGoal,
} from '@/types/learning';

const DEFAULT_FOCUS = [
  'Behavioral storytelling (STAR)',
  'Data structures & algorithms',
  'System design fundamentals',
];

// One task a day, cycling study → practice → mock → review.
const WEEK_PATTERN: TaskCategory[] = [
  'study', 'practice', 'study', 'practice', 'mock', 'review', 'review',
];

const MINUTES: Record<TaskCategory, number> = {
  study: 30,
  practice: 45,
  mock: 30,
  review: 20,
};

function taskFor(
  category: TaskCategory,
  topic: string,
): { title: string; description: string } {
  switch (category) {
    case 'study':
      return {
        title: `Study: ${topic}`,
        description: `Read the core concepts of ${topic} and summarize them in your own words.`,
      };
    case 'practice':
      return {
        title: `Practice: ${topic}`,
        description: `Work through 3–5 practice problems or exercises on ${topic}.`,
      };
    case 'mock':
      return {
        title: `Mock interview: ${topic}`,
        description: `Run a focused mock interview on ${topic}, then review the feedback.`,
      };
    case 'review':
      return {
        title: `Review: ${topic}`,
        description: `Revisit your notes and past mistakes on ${topic}; flag what still feels shaky.`,
      };
  }
}

// Build a trackable, personalized plan from a config. Deterministic per `seed`
// (tests); the handler passes a fresh one each time so regenerating shifts the
// focus rotation. One task per day, cycling task types and rotating focus areas.
export function generateLearningPlanHeuristic(
  config: LearningPlanConfig,
  seed = 0,
): LearningPlanContent {
  const focus = config.focusAreas.length > 0 ? config.focusAreas : DEFAULT_FOCUS;
  const weeks = clamp(config.durationWeeks, 1, 4);
  const totalDays = weeks * 7;
  const offset = seed % focus.length;

  const dailyTasks: LearningTask[] = Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1;
    const topic = focus[(i + offset) % focus.length]!;
    const category = WEEK_PATTERN[i % 7]!;
    const { title, description } = taskFor(category, topic);
    return {
      id: createId('task'),
      day,
      title,
      description,
      category,
      estimatedMinutes: MINUTES[category],
      done: false,
    };
  });

  const weeklyGoals: WeeklyGoal[] = Array.from({ length: weeks }, (_, w) => {
    const weekTasks = dailyTasks.filter(
      (t) => Math.ceil(t.day / 7) === w + 1,
    );
    const topics = Array.from(
      new Set(weekTasks.map((t) => t.title.split(': ')[1] ?? '')),
    ).filter(Boolean);
    return {
      week: w + 1,
      goal: `Build confidence in ${topics.slice(0, 2).join(' and ') || 'your focus areas'}.`,
      topics,
    };
  });

  const recommendedTopics = focus.slice(0, 5).map((area) => ({
    title: area,
    reason: `Commonly tested for ${config.role || 'this role'} — solidify your fundamentals here.`,
  }));

  return {
    weakAreas: focus,
    weeklyGoals,
    dailyTasks,
    recommendedTopics,
  };
}
