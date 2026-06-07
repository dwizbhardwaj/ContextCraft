export type LearningStyle =
  | "quick_quizzes"
  | "deep_dives"
  | "step_by_step"
  | "mixed";

export interface OnboardingData {
  learningGoal: string;
  topics: string[];
  learningStyle: LearningStyle | null;
  dailyGoalMinutes: number;
}

export const TOPIC_SUGGESTIONS = [
  "Programming",
  "Math",
  "Science",
  "History",
  "Languages",
  "Other",
] as const;

export const DAILY_GOAL_OPTIONS = [15, 30, 45, 60] as const;
