export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type AIRecommendation =
  | "do_this_first"
  | "quick_win"
  | "high_impact"
  | "low_priority"
  | "can_delegate"
  | "schedule_later"
  | "avoid_procrastinating";

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  status: TaskStatus;
  priority: TaskPriority;
  urgency: number;
  impact: number;
  difficulty: number;
  energyRequired: number;
  estimatedMinutes: number;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  subtasks: Subtask[];
  focusScore: number;
  aiRecommendation: AIRecommendation;
  blocksOtherTasks: boolean;
  manualOrder: number;
  notes: string;
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  dailyTaskGoal: number;
  focusBlockMinutes: number;
  showMotivationalQuotes: boolean;
  quoteCategories: string[];
  enableAIRecommendations: boolean;
  productivityGoals: {
    weeklyTasks: number;
    deepWorkHours: number;
    streakTarget: number;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  level: number;
  xp: number;
}

export type TimeLogSource = "manual" | "timer";

export interface TimeLog {
  id: string;
  userId: string;
  taskId: string;
  minutes: number;
  note: string;
  date: string;
  source: TimeLogSource;
  createdAt: string;
}

export interface ActiveTimer {
  taskId: string;
  startedAt: string;
}

export interface ProductivityLog {
  id: string;
  userId: string;
  date: string;
  tasksCompleted: number;
  totalFocusScore: number;
  productivityScore: number;
  streakCount: number;
  notes: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  xpReward: number;
}

export interface DailyQuote {
  id: string;
  text: string;
  author: string;
  category: string;
}

export interface AIInsight {
  topTaskId: string;
  reason: string;
  timeBlock: string;
  riskIfDelayed: string;
  quickAction: string;
  tasksToAvoid: string[];
  improvedWording?: string;
}

export interface GrowthMetrics {
  productivityScore: number;
  disciplineScore: number;
  momentumScore: number;
  deepWorkScore: number;
  streak: number;
  level: number;
  xp: number;
  xpToNextLevel: number;
  winOfTheDay: string;
  improveTomorrow: string;
}

export type TaskSortField =
  | "focusScore"
  | "dueDate"
  | "urgency"
  | "impact"
  | "manualOrder"
  | "createdAt";

export interface TaskFilters {
  categoryId?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  tags?: string[];
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}
