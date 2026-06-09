import { format, isToday, isThisWeek, isThisMonth, parseISO, subDays } from "date-fns";
import type { Category, GrowthMetrics, ProductivityLog, Task } from "@/types";

export function getCompletedToday(tasks: Task[]): number {
  return tasks.filter(
    (t) => t.status === "completed" && t.completedAt && isToday(parseISO(t.completedAt))
  ).length;
}

export function getOverdueTasks(tasks: Task[]): Task[] {
  return tasks.filter(
    (t) =>
      t.status !== "completed" &&
      t.dueDate &&
      parseISO(t.dueDate) < new Date() &&
      !isToday(parseISO(t.dueDate))
  );
}

export function getPendingTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.status === "pending" || t.status === "in_progress");
}

export function calculateProductivityScore(tasks: Task[], logs: ProductivityLog[]): number {
  const completedToday = getCompletedToday(tasks);
  const goal = 5;
  const todayScore = Math.min(100, Math.round((completedToday / goal) * 100));

  const recentLogs = logs.slice(-7);
  const avgRecent =
    recentLogs.length > 0
      ? recentLogs.reduce((s, l) => s + l.productivityScore, 0) / recentLogs.length
      : todayScore;

  return Math.round(todayScore * 0.6 + avgRecent * 0.4);
}

export function calculateDisciplineScore(tasks: Task[], streak: number): number {
  const overdue = getOverdueTasks(tasks).length;
  const completedOnTime = tasks.filter(
    (t) =>
      t.status === "completed" &&
      t.dueDate &&
      t.completedAt &&
      parseISO(t.completedAt) <= parseISO(t.dueDate)
  ).length;
  const totalWithDue = tasks.filter((t) => t.dueDate).length;
  const onTimeRate = totalWithDue > 0 ? (completedOnTime / totalWithDue) * 100 : 70;
  const streakBonus = Math.min(streak * 3, 30);
  const overduePenalty = overdue * 8;

  return Math.max(0, Math.min(100, Math.round(onTimeRate * 0.5 + streakBonus + 20 - overduePenalty)));
}

export function calculateMomentumScore(logs: ProductivityLog[]): number {
  if (logs.length < 2) return 50;
  const recent = logs.slice(-5);
  const trend = recent[recent.length - 1].tasksCompleted - recent[0].tasksCompleted;
  const base = recent.reduce((s, l) => s + l.tasksCompleted, 0) / recent.length;
  return Math.max(0, Math.min(100, Math.round(base * 12 + trend * 5)));
}

export function calculateDeepWorkScore(tasks: Task[]): number {
  const deepTasks = tasks.filter(
    (t) => t.status === "completed" && t.difficulty >= 4 && t.estimatedMinutes >= 60
  );
  const target = 3;
  return Math.min(100, Math.round((deepTasks.length / target) * 100));
}

export function getCategoryStats(categories: Category[], tasks: Task[]) {
  return categories.map((cat) => {
    const catTasks = tasks.filter((t) => t.categoryId === cat.id);
    const completed = catTasks.filter((t) => t.status === "completed");
    const total = catTasks.length;
    const pct = total > 0 ? Math.round((completed.length / total) * 100) : 0;

    const weekCompleted = completed.filter(
      (t) => t.completedAt && isThisWeek(parseISO(t.completedAt))
    ).length;
    const prevWeekCompleted = completed.filter((t) => {
      if (!t.completedAt) return false;
      const d = parseISO(t.completedAt);
      const twoWeeksAgo = subDays(new Date(), 14);
      const oneWeekAgo = subDays(new Date(), 7);
      return d >= twoWeeksAgo && d < oneWeekAgo;
    }).length;

    const trend: "up" | "down" | "stable" =
      weekCompleted > prevWeekCompleted
        ? "up"
        : weekCompleted < prevWeekCompleted
          ? "down"
          : "stable";

    return {
      ...cat,
      taskCount: total,
      completedCount: completed.length,
      completionPercentage: pct,
      trend,
      weekCompleted,
    };
  });
}

export function getWeeklyChartData(logs: ProductivityLog[]) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, "yyyy-MM-dd");
    const log = logs.find((l) => l.date === dateStr);
    return {
      day: format(date, "EEE"),
      completed: log?.tasksCompleted ?? 0,
      score: log?.productivityScore ?? 0,
      focus: log?.totalFocusScore ?? 0,
    };
  });
  return days;
}

export function getPriorityDistribution(tasks: Task[]) {
  const pending = tasks.filter((t) => t.status !== "completed");
  return [
    { name: "Critical", value: pending.filter((t) => t.priority === "critical").length, fill: "#f43f5e" },
    { name: "High", value: pending.filter((t) => t.priority === "high").length, fill: "#f59e0b" },
    { name: "Medium", value: pending.filter((t) => t.priority === "medium").length, fill: "#8b5cf6" },
    { name: "Low", value: pending.filter((t) => t.priority === "low").length, fill: "#64748b" },
  ];
}

export function getCompletionRate(tasks: Task[], period: "day" | "week" | "month"): number {
  const completed = tasks.filter((t) => {
    if (t.status !== "completed" || !t.completedAt) return false;
    const d = parseISO(t.completedAt);
    if (period === "day") return isToday(d);
    if (period === "week") return isThisWeek(d);
    return isThisMonth(d);
  });
  const created = tasks.filter((t) => {
    const d = parseISO(t.createdAt);
    if (period === "day") return isToday(d);
    if (period === "week") return isThisWeek(d);
    return isThisMonth(d);
  });
  const denominator = Math.max(created.length, completed.length, 1);
  return Math.round((completed.length / denominator) * 100);
}

export function calculateGrowthMetrics(
  tasks: Task[],
  logs: ProductivityLog[],
  level: number,
  xp: number
): GrowthMetrics {
  const streak = logs.length > 0 ? logs[logs.length - 1].streakCount : 0;
  const xpToNextLevel = level * 500 - xp;

  const topCompleted = tasks
    .filter((t) => t.status === "completed" && t.completedAt && isToday(parseISO(t.completedAt)))
    .sort((a, b) => b.impact - a.impact)[0];

  return {
    productivityScore: calculateProductivityScore(tasks, logs),
    disciplineScore: calculateDisciplineScore(tasks, streak),
    momentumScore: calculateMomentumScore(logs),
    deepWorkScore: calculateDeepWorkScore(tasks),
    streak,
    level,
    xp,
    xpToNextLevel: Math.max(0, xpToNextLevel),
    winOfTheDay: topCompleted?.title ?? "Show up and complete one meaningful task.",
    improveTomorrow:
      getOverdueTasks(tasks).length > 0
        ? `Clear ${getOverdueTasks(tasks).length} overdue task(s) before adding new ones.`
        : "Protect your morning focus block — no meetings before 10 AM.",
  };
}

export function getFocusTimeEstimate(tasks: Task[]): number {
  return getPendingTasks(tasks).reduce((s, t) => s + t.estimatedMinutes, 0);
}
