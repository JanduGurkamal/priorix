import type {
  Achievement,
  Category,
  ProductivityLog,
  Task,
  TimeLog,
  User,
  UserPreferences,
} from "@/types";
import type {
  Achievement as DbAchievement,
  Category as DbCategory,
  ProductivityLog as DbLog,
  Subtask,
  Task as DbTask,
  TimeLog as DbTimeLog,
  User as DbUser,
} from "@prisma/client";

type TaskWithSubtasks = DbTask & { subtasks: Subtask[] };

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "dark",
  dailyTaskGoal: 5,
  focusBlockMinutes: 90,
  showMotivationalQuotes: true,
  quoteCategories: ["Discipline", "Focus", "Execution"],
  enableAIRecommendations: true,
  productivityGoals: { weeklyTasks: 25, deepWorkHours: 12, streakTarget: 14 },
};

export function parsePreferences(raw: string): UserPreferences {
  try {
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function toUser(db: DbUser): User {
  return {
    id: db.id,
    name: db.name,
    email: db.email,
    preferences: parsePreferences(db.preferences),
    level: db.level,
    xp: db.xp,
  };
}

export function toCategory(db: DbCategory): Category {
  return {
    id: db.id,
    name: db.name,
    icon: db.icon,
    color: db.color,
    description: db.description,
    createdAt: db.createdAt.toISOString(),
  };
}

export function toTask(db: TaskWithSubtasks): Task {
  return {
    id: db.id,
    title: db.title,
    description: db.description,
    categoryId: db.categoryId,
    status: db.status as Task["status"],
    priority: db.priority as Task["priority"],
    urgency: db.urgency,
    impact: db.impact,
    difficulty: db.difficulty,
    energyRequired: db.energyRequired,
    estimatedMinutes: db.estimatedMinutes,
    dueDate: db.dueDate ? db.dueDate.toISOString().slice(0, 10) : null,
    completedAt: db.completedAt?.toISOString() ?? null,
    createdAt: db.createdAt.toISOString(),
    updatedAt: db.updatedAt.toISOString(),
    tags: JSON.parse(db.tags || "[]"),
    subtasks: db.subtasks.map((s) => ({
      id: s.id,
      taskId: s.taskId,
      title: s.title,
      completed: s.completed,
    })),
    focusScore: db.focusScore,
    aiRecommendation: db.aiRecommendation as Task["aiRecommendation"],
    blocksOtherTasks: db.blocksOtherTasks,
    manualOrder: db.manualOrder,
    notes: db.notes,
  };
}

export function toTimeLog(db: DbTimeLog): TimeLog {
  return {
    id: db.id,
    userId: db.userId,
    taskId: db.taskId,
    minutes: db.minutes,
    note: db.note,
    date: db.date,
    source: db.source as TimeLog["source"],
    createdAt: db.createdAt.toISOString(),
  };
}

export function toLog(db: DbLog): ProductivityLog {
  return {
    id: db.id,
    userId: db.userId,
    date: db.date,
    tasksCompleted: db.tasksCompleted,
    totalFocusScore: db.totalFocusScore,
    productivityScore: db.productivityScore,
    streakCount: db.streakCount,
    notes: db.notes,
  };
}

export function toAchievement(
  db: DbAchievement,
  unlockedAt: string | null
): Achievement {
  return {
    id: db.id,
    title: db.title,
    description: db.description,
    icon: db.icon,
    xpReward: db.xpReward,
    unlockedAt,
  };
}
