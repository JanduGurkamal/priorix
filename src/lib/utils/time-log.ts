import { format, isToday, parseISO } from "date-fns";
import type { TimeLog } from "@/types";

export function getTaskLoggedMinutes(timeLogs: TimeLog[], taskId: string): number {
  return timeLogs.filter((l) => l.taskId === taskId).reduce((sum, l) => sum + l.minutes, 0);
}

export function getTodayLoggedMinutes(timeLogs: TimeLog[]): number {
  return timeLogs
    .filter((l) => isToday(parseISO(l.date)))
    .reduce((sum, l) => sum + l.minutes, 0);
}

export function getLogsForDate(timeLogs: TimeLog[], date: string): TimeLog[] {
  return timeLogs.filter((l) => l.date === date);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatTimerDisplay(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function todayDateString(): string {
  return format(new Date(), "yyyy-MM-dd");
}
