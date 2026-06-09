import { addDays, format, subDays } from "date-fns";
import { prisma } from "@/lib/prisma";
import { enrichTask } from "@/lib/prioritization/focus-score";
import { SEED_ACHIEVEMENTS, SEED_CATEGORIES } from "@/lib/data/seed";
import type { UserPreferences } from "@/types";

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "dark",
  dailyTaskGoal: 5,
  focusBlockMinutes: 90,
  showMotivationalQuotes: true,
  quoteCategories: ["Discipline", "Focus", "Execution"],
  enableAIRecommendations: true,
  productivityGoals: { weeklyTasks: 25, deepWorkHours: 12, streakTarget: 14 },
};

const SAMPLE_TASKS = [
  { title: "Finalize Q2 revenue forecast model", category: 0, priority: "critical", urgency: 5, impact: 5, difficulty: 4, minutes: 120, dueIn: 1, status: "in_progress" },
  { title: "Ship landing page redesign", category: 0, priority: "high", urgency: 4, impact: 5, difficulty: 3, minutes: 180, dueIn: 3, status: "pending" },
  { title: "Review enterprise contract — Acme Corp", category: 2, priority: "critical", urgency: 5, impact: 5, difficulty: 2, minutes: 45, dueIn: 0, status: "pending" },
  { title: "Write deep-dive article on AI productivity", category: 4, priority: "medium", urgency: 3, impact: 4, difficulty: 4, minutes: 150, dueIn: 5, status: "pending" },
  { title: "Morning strength training session", category: 3, priority: "medium", urgency: 3, impact: 3, difficulty: 3, minutes: 45, dueIn: 0, status: "completed" },
  { title: "Refactor authentication middleware", category: 1, priority: "high", urgency: 3, impact: 4, difficulty: 5, minutes: 240, dueIn: 7, status: "pending", blocks: true },
  { title: "Send weekly client status updates", category: 2, priority: "high", urgency: 4, impact: 3, difficulty: 2, minutes: 60, dueIn: 0, status: "pending" },
  { title: "Research competitor pricing changes", category: 0, priority: "medium", urgency: 2, impact: 4, difficulty: 2, minutes: 90, dueIn: 10, status: "pending" },
  { title: "Record product demo video", category: 4, priority: "high", urgency: 4, impact: 4, difficulty: 3, minutes: 120, dueIn: 4, status: "pending" },
  { title: "Build analytics dashboard v1", category: 1, priority: "high", urgency: 4, impact: 5, difficulty: 4, minutes: 300, dueIn: 6, status: "in_progress" },
] as const;

export async function ensureAchievementsExist() {
  for (const ach of SEED_ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { id: ach.id },
      update: {},
      create: {
        id: ach.id,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        xpReward: ach.xpReward,
      },
    });
  }
}

export async function ensureDefaultCategory(userId: string): Promise<string> {
  const existing = await prisma.category.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });
  if (existing) return existing.id;

  const created = await prisma.category.create({
    data: {
      name: "General",
      icon: "Folder",
      color: "#8b5cf6",
      description: "Default category",
      userId,
    },
  });
  return created.id;
}

export async function createUserWorkspace(
  userId: string,
  options?: { withSampleData?: boolean }
) {
  const withSampleData = options?.withSampleData ?? false;
  const now = new Date();

  await ensureAchievementsExist();
  await ensureDefaultCategory(userId);

  const categoryIdMap: string[] = [];

  if (withSampleData) {
    for (const cat of SEED_CATEGORIES) {
      const created = await prisma.category.create({
        data: {
          name: cat.name,
          icon: cat.icon,
          color: cat.color,
          description: cat.description,
          userId,
        },
      });
      categoryIdMap.push(created.id);
    }
  }

  if (withSampleData) {
    for (let i = 0; i < SAMPLE_TASKS.length; i++) {
      const t = SAMPLE_TASKS[i];
      const enriched = enrichTask({
        id: "temp",
        title: t.title,
        description: "",
        categoryId: categoryIdMap[t.category],
        status: t.status,
        priority: t.priority,
        urgency: t.urgency,
        impact: t.impact,
        difficulty: t.difficulty,
        energyRequired: Math.min(5, t.difficulty),
        estimatedMinutes: t.minutes,
        dueDate: format(addDays(now, t.dueIn), "yyyy-MM-dd"),
        completedAt: t.status === "completed" ? now.toISOString() : null,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        tags: [],
        subtasks: [],
        blocksOtherTasks: "blocks" in t ? t.blocks : false,
        manualOrder: i + 1,
        notes: "",
      });

      await prisma.task.create({
        data: {
          title: enriched.title,
          description: enriched.description,
          categoryId: categoryIdMap[t.category],
          userId,
          status: enriched.status,
          priority: enriched.priority,
          urgency: enriched.urgency,
          impact: enriched.impact,
          difficulty: enriched.difficulty,
          energyRequired: enriched.energyRequired,
          estimatedMinutes: enriched.estimatedMinutes,
          dueDate: addDays(now, t.dueIn),
          completedAt: t.status === "completed" ? now : null,
          tags: "[]",
          focusScore: enriched.focusScore,
          aiRecommendation: enriched.aiRecommendation,
          blocksOtherTasks: enriched.blocksOtherTasks,
          manualOrder: enriched.manualOrder,
          notes: enriched.notes,
        },
      });
    }

    for (let i = 0; i < 14; i++) {
      const date = subDays(now, 13 - i);
      const tasksCompleted = [3, 4, 5, 2, 6, 4, 5, 3, 7, 4, 5, 6, 3, 2][i];
      await prisma.productivityLog.create({
        data: {
          userId,
          date: format(date, "yyyy-MM-dd"),
          tasksCompleted,
          totalFocusScore: tasksCompleted * 45,
          productivityScore: Math.min(100, tasksCompleted * 18 + 10),
          streakCount: i < 10 ? i + 1 : 10,
        },
      });
    }
  }

  if (withSampleData) {
    const unlockedIds = SEED_ACHIEVEMENTS.filter((a) => a.unlockedAt).map((a) => a.id);
    for (const achievementId of unlockedIds) {
      await prisma.userAchievement.create({
        data: {
          userId,
          achievementId,
          unlockedAt: subDays(now, 5),
        },
      });
    }
  }
}

export async function createUser(
  name: string,
  email: string,
  passwordHash: string
) {
  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      preferences: JSON.stringify(DEFAULT_PREFERENCES),
    },
  });

  await createUserWorkspace(user.id);
  return user;
}
