import { differenceInDays, isPast, parseISO } from "date-fns";
import type { AIRecommendation, Task, TaskPriority } from "@/types";

const PRIORITY_WEIGHTS: Record<TaskPriority, number> = {
  low: 5,
  medium: 15,
  high: 25,
  critical: 35,
};

/**
 * Focus Score Formula
 * -------------------
 * Base score from weighted factors minus effort penalty, capped 0–100.
 *
 * Components:
 * - Urgency (1–5) × 15
 * - Impact (1–5) × 20
 * - User priority (low→critical) × fixed weight
 * - Due date pressure (higher when closer or overdue)
 * - Overdue boost (+25 when past due and incomplete)
 * - Blocking boost (+15 when task blocks others)
 * - Effort penalty: difficulty × 3 + estimated hours × 2
 */
export function calculateFocusScore(task: Omit<Task, "focusScore" | "aiRecommendation">): number {
  const urgencyWeight = task.urgency * 15;
  const impactWeight = task.impact * 20;
  const priorityWeight = PRIORITY_WEIGHTS[task.priority];

  let dueDatePressure = 0;
  if (task.dueDate) {
    const due = parseISO(task.dueDate);
    const daysUntil = differenceInDays(due, new Date());

    if (daysUntil < 0) {
      dueDatePressure = 30 + Math.min(Math.abs(daysUntil) * 5, 25);
    } else if (daysUntil === 0) {
      dueDatePressure = 25;
    } else if (daysUntil <= 3) {
      dueDatePressure = 20;
    } else if (daysUntil <= 7) {
      dueDatePressure = 12;
    } else {
      dueDatePressure = Math.max(0, 8 - Math.floor(daysUntil / 7));
    }
  }

  const effortPenalty = task.difficulty * 3 + (task.estimatedMinutes / 60) * 2;
  const overdueBoost =
    task.dueDate && isPast(parseISO(task.dueDate)) && task.status !== "completed" ? 25 : 0;
  const blockingBoost = task.blocksOtherTasks ? 15 : 0;

  const raw =
    urgencyWeight +
    impactWeight +
    priorityWeight +
    dueDatePressure +
    overdueBoost +
    blockingBoost -
    effortPenalty;

  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function getAIRecommendation(
  task: Omit<Task, "aiRecommendation"> & { focusScore: number }
): AIRecommendation {
  if (task.status === "completed") return "low_priority";

  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate));
  const daysUntil = task.dueDate
    ? differenceInDays(parseISO(task.dueDate), new Date())
    : null;

  if (isOverdue) return "avoid_procrastinating";
  if (task.focusScore >= 75 && task.urgency >= 4) return "do_this_first";
  if (task.estimatedMinutes <= 30 && task.impact >= 3) return "quick_win";
  if (task.impact >= 4 && task.difficulty >= 3) return "high_impact";
  if (task.difficulty <= 2 && task.urgency <= 2 && task.impact <= 3) return "can_delegate";
  if (daysUntil !== null && daysUntil > 14) return "schedule_later";
  if (task.focusScore < 30) return "low_priority";

  return task.focusScore >= 50 ? "high_impact" : "schedule_later";
}

export const AI_RECOMMENDATION_LABELS: Record<AIRecommendation, string> = {
  do_this_first: "Do This First",
  quick_win: "Quick Win",
  high_impact: "High Impact",
  low_priority: "Low Priority",
  can_delegate: "Can Be Delegated",
  schedule_later: "Schedule Later",
  avoid_procrastinating: "Avoid Procrastinating",
};

export const AI_RECOMMENDATION_COLORS: Record<AIRecommendation, string> = {
  do_this_first: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  quick_win: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  high_impact: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  low_priority: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  can_delegate: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  schedule_later: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  avoid_procrastinating: "bg-rose-500/20 text-rose-300 border-rose-500/30",
};

export function enrichTask<T extends Omit<Task, "focusScore" | "aiRecommendation">>(
  task: T
): T & { focusScore: number; aiRecommendation: AIRecommendation } {
  const focusScore = calculateFocusScore(task);
  const aiRecommendation = getAIRecommendation({ ...task, focusScore });
  return { ...task, focusScore, aiRecommendation };
}
