"use client";

import { useMemo } from "react";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth } from "date-fns";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { useAppStore } from "@/store/use-app-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PriorityBadge } from "@/components/tasks/priority-badge";

export default function CalendarPage() {
  const tasks = useAppStore((s) => s.tasks);
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const tasksByDate = useMemo(() => {
    const map = new Map<string, typeof tasks>();
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      const key = t.dueDate;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    });
    return map;
  }, [tasks]);

  const upcoming = tasks
    .filter((t) => t.dueDate && t.status !== "completed")
    .sort((a, b) => (a.dueDate! > b.dueDate! ? 1 : -1))
    .slice(0, 10);

  const startPad = monthStart.getDay();

  return (
    <div>
      <DashboardHeader
        title="Calendar"
        subtitle="Timeline view of your tasks and deadlines."
      />

      <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">{format(today, "MMMM yyyy")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: startPad }).map((_, i) => (
                <div key={`pad-${i}`} className="aspect-square" />
              ))}
              {days.map((day) => {
                const key = format(day, "yyyy-MM-dd");
                const dayTasks = tasksByDate.get(key) ?? [];
                const isToday = isSameDay(day, today);

                return (
                  <div
                    key={key}
                    className={cn(
                      "aspect-square rounded-lg border border-border/30 p-1 transition-colors",
                      isToday && "border-violet-500/50 bg-violet-500/10",
                      !isSameMonth(day, today) && "opacity-40"
                    )}
                  >
                    <p className={cn("text-xs font-medium", isToday && "text-violet-300")}>
                      {format(day, "d")}
                    </p>
                    <div className="mt-0.5 space-y-0.5">
                      {dayTasks.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className={cn(
                            "truncate rounded px-1 text-[9px] leading-tight",
                            t.status === "completed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-violet-500/20 text-violet-300"
                          )}
                        >
                          {t.title}
                        </div>
                      ))}
                      {dayTasks.length > 2 && (
                        <p className="text-[9px] text-muted-foreground">+{dayTasks.length - 2}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>
            ) : (
              upcoming.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border/50 p-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {task.dueDate && format(parseISO(task.dueDate), "EEEE, MMM d")} · {task.estimatedMinutes}m
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={task.priority} />
                    <Badge variant="outline" className="text-[10px]">
                      Score {task.focusScore}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
