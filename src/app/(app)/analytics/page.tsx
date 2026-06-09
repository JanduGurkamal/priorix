"use client";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  WeeklyProgressChart,
  PriorityDistributionChart,
  FocusScoreTrendChart,
} from "@/components/analytics/analytics-chart";
import { ProductivityScoreCard } from "@/components/dashboard/productivity-score-card";
import { useAppStore } from "@/store/use-app-store";
import {
  calculateGrowthMetrics,
  getCategoryStats,
  getCompletionRate,
  getOverdueTasks,
  getPriorityDistribution,
  getWeeklyChartData,
} from "@/lib/utils/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils/time-log";
import { BarChart3, Calendar, TrendingUp, Zap } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function AnalyticsPage() {
  const tasks = useAppStore((s) => s.tasks);
  const categories = useAppStore((s) => s.categories);
  const logs = useAppStore((s) => s.logs);
  const user = useAppStore((s) => s.user);
  const timeLogs = useAppStore((s) => s.timeLogs);

  const totalLogged = timeLogs.reduce((s, l) => s + l.minutes, 0);
  const totalEstimated = tasks.reduce((s, t) => s + t.estimatedMinutes, 0);

  const growth = calculateGrowthMetrics(tasks, logs, user.level, user.xp);
  const categoryStats = getCategoryStats(categories, tasks);
  const mostProductive = [...categoryStats].sort((a, b) => b.weekCompleted - a.weekCompleted)[0];
  const highImpactCompleted = tasks.filter((t) => t.status === "completed" && t.impact >= 4).length;
  const avgPerDay = logs.length > 0
    ? Math.round(logs.reduce((s, l) => s + l.tasksCompleted, 0) / logs.length * 10) / 10
    : 0;

  const focusTrend = getWeeklyChartData(logs).map((d) => ({ day: d.day, focus: d.focus }));

  return (
    <div>
      <DashboardHeader
        title="Analytics"
        subtitle="Track productivity patterns and optimize your focus."
      />

      <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Daily Rate" value={`${getCompletionRate(tasks, "day")}%`} icon={Calendar} index={0} />
          <StatCard label="Weekly Rate" value={`${getCompletionRate(tasks, "week")}%`} icon={BarChart3} accent="emerald" index={1} />
          <StatCard label="Monthly Rate" value={`${getCompletionRate(tasks, "month")}%`} icon={TrendingUp} accent="amber" index={2} />
          <StatCard label="Avg/Day" value={avgPerDay} icon={Zap} accent="violet" index={3} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <WeeklyProgressChart data={getWeeklyChartData(logs)} />
            <div className="grid gap-6 sm:grid-cols-2">
              <FocusScoreTrendChart data={focusTrend} />
              <PriorityDistributionChart data={getPriorityDistribution(tasks)} />
            </div>
          </div>

          <div className="space-y-6">
            <ProductivityScoreCard score={growth.productivityScore} label="Overall Score" />

            <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base">Key Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">High-Impact Completed</span>
                    <span className="font-medium">{highImpactCompleted}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Overdue Tasks</span>
                    <span className="font-medium text-rose-400">{getOverdueTasks(tasks).length}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-medium">{growth.streak} days</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Time Logged</span>
                    <span className="font-medium text-violet-300">{formatDuration(totalLogged)}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-muted-foreground">Est. Total</span>
                    <span className="font-medium">{formatDuration(totalEstimated)}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Most Productive</span>
                    <span className="font-medium">{mostProductive?.name ?? "—"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Category Productivity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categoryStats.map((cat) => (
                <div key={cat.id}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-muted-foreground">
                      {cat.completedCount}/{cat.taskCount} · {cat.completionPercentage}%
                    </span>
                  </div>
                  <Progress value={cat.completionPercentage} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Productivity Score History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {logs.slice(-7).map((log) => (
                <div key={log.id} className="text-center">
                  <div
                    className="mx-auto mb-1 w-full rounded-lg bg-violet-500/20"
                    style={{ height: `${Math.max(20, log.productivityScore)}px`, maxHeight: 100 }}
                  />
                  <p className="text-[10px] text-muted-foreground">{log.date.slice(5)}</p>
                  <p className="text-xs font-medium">{log.productivityScore}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
