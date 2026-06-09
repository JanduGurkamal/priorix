import { prisma } from "@/lib/prisma";
import { enrichTask } from "@/lib/prioritization/focus-score";
import { ensureDefaultCategory } from "@/lib/db/workspace";
import { toAchievement, toCategory, toLog, toTask, toTimeLog, toUser } from "@/lib/db/mappers";
import type { Achievement, Category, ProductivityLog, Task, TimeLog, User } from "@/types";

export interface WorkspaceData {
  user: User;
  tasks: Task[];
  categories: Category[];
  logs: ProductivityLog[];
  timeLogs: TimeLog[];
  achievements: Achievement[];
}

export async function loadWorkspace(userId: string): Promise<WorkspaceData> {
  await ensureDefaultCategory(userId);

  const [user, categories, tasks, logs, timeLogs, userAchievements, allAchievements] =
    await Promise.all([
      prisma.user.findUniqueOrThrow({ where: { id: userId } }),
      prisma.category.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
      prisma.task.findMany({
        where: { userId },
        include: { subtasks: true },
        orderBy: { manualOrder: "asc" },
      }),
      prisma.productivityLog.findMany({ where: { userId }, orderBy: { date: "asc" } }),
      prisma.timeLog.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
      prisma.userAchievement.findMany({ where: { userId } }),
      prisma.achievement.findMany(),
    ]);

  const unlockedMap = new Map(
    userAchievements.map((ua) => [ua.achievementId, ua.unlockedAt?.toISOString() ?? null])
  );

  return {
    user: toUser(user),
    categories: categories.map(toCategory),
    tasks: tasks.map(toTask),
    logs: logs.map(toLog),
    timeLogs: timeLogs.map(toTimeLog),
    achievements: allAchievements.map((a) =>
      toAchievement(a, unlockedMap.get(a.id) ?? null)
    ),
  };
}

export async function saveWorkspace(userId: string, data: WorkspaceData) {
  const timeLogs = data.timeLogs ?? [];
  const logs = data.logs ?? [];

  const defaultCategoryId = await ensureDefaultCategory(userId);
  const categories = data.categories.length > 0 ? data.categories : [];
  const tasks = data.tasks.map((task) => ({
    ...task,
    categoryId:
      task.categoryId && categories.some((c) => c.id === task.categoryId)
        ? task.categoryId
        : defaultCategoryId,
  }));

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        name: data.user.name,
        level: data.user.level,
        xp: data.user.xp,
        preferences: JSON.stringify(data.user.preferences),
      },
    });

    const existingCats = await tx.category.findMany({ where: { userId }, select: { id: true } });
    const incomingCatIds = new Set(categories.map((c) => c.id));
    if (!incomingCatIds.has(defaultCategoryId)) {
      incomingCatIds.add(defaultCategoryId);
    }
    const catsToDelete = existingCats.filter(
      (c) => !incomingCatIds.has(c.id) && c.id !== defaultCategoryId
    );
    if (catsToDelete.length > 0) {
      await tx.category.deleteMany({ where: { id: { in: catsToDelete.map((c) => c.id) } } });
    }

    for (const cat of categories) {
      await tx.category.upsert({
        where: { id: cat.id },
        create: {
          id: cat.id,
          name: cat.name,
          icon: cat.icon,
          color: cat.color,
          description: cat.description,
          userId,
          createdAt: new Date(cat.createdAt),
        },
        update: {
          name: cat.name,
          icon: cat.icon,
          color: cat.color,
          description: cat.description,
        },
      });
    }

    const existingTasks = await tx.task.findMany({
      where: { userId },
      select: { id: true },
    });
    const incomingTaskIds = new Set(tasks.map((t) => t.id));
    const toDelete = existingTasks.filter((t) => !incomingTaskIds.has(t.id));
    if (toDelete.length > 0) {
      await tx.task.deleteMany({ where: { id: { in: toDelete.map((t) => t.id) } } });
    }

    for (const task of tasks) {
      const { focusScore: _fs, aiRecommendation: _ar, ...taskBase } = task;
      const enriched = enrichTask(taskBase);

      await tx.task.upsert({
        where: { id: task.id },
        create: {
          id: task.id,
          title: task.title,
          description: task.description,
          categoryId: task.categoryId,
          userId,
          status: task.status,
          priority: task.priority,
          urgency: task.urgency,
          impact: task.impact,
          difficulty: task.difficulty,
          energyRequired: task.energyRequired,
          estimatedMinutes: task.estimatedMinutes,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          completedAt: task.completedAt ? new Date(task.completedAt) : null,
          tags: JSON.stringify(task.tags),
          focusScore: enriched.focusScore,
          aiRecommendation: enriched.aiRecommendation,
          blocksOtherTasks: task.blocksOtherTasks,
          manualOrder: task.manualOrder,
          notes: task.notes,
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt),
          subtasks: {
            create: task.subtasks.map((s) => ({
              id: s.id,
              title: s.title,
              completed: s.completed,
            })),
          },
        },
        update: {
          title: task.title,
          description: task.description,
          categoryId: task.categoryId,
          status: task.status,
          priority: task.priority,
          urgency: task.urgency,
          impact: task.impact,
          difficulty: task.difficulty,
          energyRequired: task.energyRequired,
          estimatedMinutes: task.estimatedMinutes,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          completedAt: task.completedAt ? new Date(task.completedAt) : null,
          tags: JSON.stringify(task.tags),
          focusScore: enriched.focusScore,
          aiRecommendation: enriched.aiRecommendation,
          blocksOtherTasks: task.blocksOtherTasks,
          manualOrder: task.manualOrder,
          notes: task.notes,
          updatedAt: new Date(),
        },
      });

      await tx.subtask.deleteMany({ where: { taskId: task.id } });
      if (task.subtasks.length > 0) {
        await tx.subtask.createMany({
          data: task.subtasks.map((s) => ({
            id: s.id,
            taskId: task.id,
            title: s.title,
            completed: s.completed,
          })),
        });
      }
    }

    for (const log of logs) {
      await tx.productivityLog.upsert({
        where: { userId_date: { userId, date: log.date } },
        create: {
          id: log.id,
          userId,
          date: log.date,
          tasksCompleted: log.tasksCompleted,
          totalFocusScore: log.totalFocusScore,
          productivityScore: log.productivityScore,
          streakCount: log.streakCount,
          notes: log.notes,
        },
        update: {
          tasksCompleted: log.tasksCompleted,
          totalFocusScore: log.totalFocusScore,
          productivityScore: log.productivityScore,
          streakCount: log.streakCount,
          notes: log.notes,
        },
      });
    }

    for (const ach of data.achievements) {
      if (ach.unlockedAt) {
        await tx.userAchievement.upsert({
          where: { userId_achievementId: { userId, achievementId: ach.id } },
          create: {
            userId,
            achievementId: ach.id,
            unlockedAt: new Date(ach.unlockedAt),
          },
          update: { unlockedAt: new Date(ach.unlockedAt) },
        });
      }
    }

    const existingTimeLogs = await tx.timeLog.findMany({
      where: { userId },
      select: { id: true },
    });
    const incomingTimeLogIds = new Set(timeLogs.map((l) => l.id));
    const timeLogsToDelete = existingTimeLogs.filter((l) => !incomingTimeLogIds.has(l.id));
    if (timeLogsToDelete.length > 0) {
      await tx.timeLog.deleteMany({
        where: { id: { in: timeLogsToDelete.map((l) => l.id) } },
      });
    }

    for (const entry of timeLogs) {
      await tx.timeLog.upsert({
        where: { id: entry.id },
        create: {
          id: entry.id,
          userId,
          taskId: entry.taskId,
          minutes: entry.minutes,
          note: entry.note,
          date: entry.date,
          source: entry.source,
          createdAt: new Date(entry.createdAt),
        },
        update: {
          taskId: entry.taskId,
          minutes: entry.minutes,
          note: entry.note,
          date: entry.date,
          source: entry.source,
        },
      });
    }
  });
}
