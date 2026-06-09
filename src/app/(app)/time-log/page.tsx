"use client";

import { useMemo, useState } from "react";
import { format, parseISO, subDays } from "date-fns";
import { Clock, Trash2 } from "lucide-react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useAppStore } from "@/store/use-app-store";
import { formatDuration, getTodayLoggedMinutes } from "@/lib/utils/time-log";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TimeLogPage() {
  const tasks = useAppStore((s) => s.tasks);
  const timeLogs = useAppStore((s) => s.timeLogs);
  const deleteTimeLog = useAppStore((s) => s.deleteTimeLog);

  const [taskFilter, setTaskFilter] = useState("all");

  const todayMinutes = getTodayLoggedMinutes(timeLogs);
  const weekMinutes = useMemo(() => {
    const cutoff = format(subDays(new Date(), 7), "yyyy-MM-dd");
    return timeLogs
      .filter((l) => l.date >= cutoff)
      .reduce((s, l) => s + l.minutes, 0);
  }, [timeLogs]);

  const filteredLogs = useMemo(() => {
    const logs =
      taskFilter === "all" ? timeLogs : timeLogs.filter((l) => l.taskId === taskFilter);
    return [...logs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [timeLogs, taskFilter]);

  const dailyBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    timeLogs.forEach((l) => {
      map.set(l.date, (map.get(l.date) ?? 0) + l.minutes);
    });
    return Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), "yyyy-MM-dd");
      return {
        day: format(parseISO(date), "EEE"),
        minutes: map.get(date) ?? 0,
      };
    });
  }, [timeLogs]);

  const maxDayMinutes = Math.max(...dailyBreakdown.map((d) => d.minutes), 1);

  return (
    <div>
      <DashboardHeader
        title="Time Log"
        subtitle="Track focus time with timers or manual entries."
      />

      <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Today" value={formatDuration(todayMinutes)} icon={Clock} index={0} />
          <StatCard
            label="This Week"
            value={formatDuration(weekMinutes)}
            icon={Clock}
            accent="emerald"
            index={1}
          />
          <StatCard
            label="Total Entries"
            value={timeLogs.length}
            icon={Clock}
            accent="violet"
            index={2}
          />
        </div>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Last 7 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between gap-2 h-32">
              {dailyBreakdown.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md bg-violet-500/60 transition-all"
                    style={{ height: `${Math.max(4, (d.minutes / maxDayMinutes) * 100)}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">{d.day}</span>
                  <span className="text-[10px] font-medium">{d.minutes}m</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Select value={taskFilter} onValueChange={setTaskFilter}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Filter by task" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tasks</SelectItem>
              {tasks.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title.length > 40 ? `${t.title.slice(0, 40)}…` : t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">{filteredLogs.length} entries</p>
        </div>

        <div className="space-y-2">
          {filteredLogs.length === 0 ? (
            <Card className="border-dashed border-border/50 bg-card/30">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                No time logged yet. Use the timer or log time from any task card.
              </CardContent>
            </Card>
          ) : (
            filteredLogs.map((log) => {
              const task = tasks.find((t) => t.id === log.taskId);
              return (
                <Card key={log.id} className="border-border/50 bg-card/60 backdrop-blur-sm">
                  <CardContent className="flex items-center justify-between gap-4 p-4">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{task?.title ?? "Unknown task"}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{format(parseISO(log.date), "MMM d, yyyy")}</span>
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {log.source}
                        </Badge>
                        {log.note && <span className="truncate">— {log.note}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-lg font-semibold text-violet-300">
                        {formatDuration(log.minutes)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteTimeLog(log.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
