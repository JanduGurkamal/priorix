"use client";

import { CheckCircle2, Clock, ListTodo, AlertTriangle, Target, Timer } from "lucide-react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProductivityScoreCard } from "@/components/dashboard/productivity-score-card";
import { DailyQuoteCard } from "@/components/dashboard/daily-quote-card";
import { AIRecommendationCard } from "@/components/dashboard/ai-recommendation-card";
import { StreakCard } from "@/components/dashboard/streak-card";
import { DailyPlanCard } from "@/components/dashboard/daily-plan-card";
import { AchievementBadge } from "@/components/dashboard/achievement-badge";
import { FocusScoreBadge } from "@/components/tasks/focus-score-badge";
import { CategoryCard } from "@/components/categories/category-card";
import { WeeklyProgressChart, PriorityDistributionChart } from "@/components/analytics/analytics-chart";
import { useAppStore } from "@/store/use-app-store";
import {
  calculateGrowthMetrics,
  getCategoryStats,
  getCompletedToday,
  getFocusTimeEstimate,
  getOverdueTasks,
  getPendingTasks,
  getPriorityDistribution,
  getWeeklyChartData,
} from "@/lib/utils/analytics";
import { formatDuration, getTodayLoggedMinutes } from "@/lib/utils/time-log";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const tasks = useAppStore((s) => s.tasks);
  const categories = useAppStore((s) => s.categories);
  const logs = useAppStore((s) => s.logs);
  const achievements = useAppStore((s) => s.achievements);
  const user = useAppStore((s) => s.user);
  const timeLogs = useAppStore((s) => s.timeLogs);

  const growth = calculateGrowthMetrics(tasks, logs, user.level, user.xp);
  const todayLogged = getTodayLoggedMinutes(timeLogs);
  const categoryStats = getCategoryStats(categories, tasks);
  const topTasks = [...tasks]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => b.focusScore - a.focusScore)
    .slice(0, 3);

  return (
    <div>
      <DashboardHeader
        title={`Good morning, ${user.name.split(" ")[0] || "there"}`}
        subtitle="Here's your focus command center for today."
      />

      <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Total Tasks" value={tasks.length} icon={ListTodo} index={0} />
          <StatCard label="Completed Today" value={getCompletedToday(tasks)} icon={CheckCircle2} accent="emerald" index={1} />
          <StatCard label="Time Logged Today" value={formatDuration(todayLogged)} icon={Timer} accent="violet" index={2} />
          <StatCard label="Pending" value={getPendingTasks(tasks).length} icon={Clock} accent="amber" index={3} />
          <StatCard
            label="Overdue"
            value={getOverdueTasks(tasks).length}
            icon={AlertTriangle}
            accent="rose"
            index={4}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Target className="h-4 w-4 text-violet-400" />
                  Today&apos;s Top 3 Focus Tasks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {topTasks.map((task, i) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-4 rounded-xl border border-border/50 bg-background/40 p-4"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-sm font-bold text-violet-300">
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.estimatedMinutes} min · Impact {task.impact}/5</p>
                    </div>
                    <FocusScoreBadge score={task.focusScore} recommendation={task.aiRecommendation} showBar={false} size="sm" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid gap-6 sm:grid-cols-2">
              <WeeklyProgressChart data={getWeeklyChartData(logs)} />
              <PriorityDistributionChart data={getPriorityDistribution(tasks)} />
            </div>
          </div>

          <div className="space-y-6">
            <ProductivityScoreCard
              score={growth.productivityScore}
              subtitle={`Focus time: ${Math.round(getFocusTimeEstimate(tasks) / 60)}h ${getFocusTimeEstimate(tasks) % 60}m remaining`}
            />
            <StreakCard
              streak={growth.streak}
              level={growth.level}
              xp={growth.xp}
              xpToNext={growth.xpToNextLevel}
            />
            <AIRecommendationCard />
            <DailyQuoteCard />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <DailyPlanCard />

          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base">Growth Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Discipline", value: growth.disciplineScore },
                  { label: "Momentum", value: growth.momentumScore },
                  { label: "Deep Work", value: growth.deepWorkScore },
                  { label: "Productivity", value: growth.productivityScore },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl bg-background/40 p-3 ring-1 ring-border/50">
                    <p className="text-xs text-muted-foreground">{m.label}</p>
                    <p className="text-2xl font-bold">{m.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-3">
                <div className="rounded-lg bg-emerald-500/10 p-3 ring-1 ring-emerald-500/20">
                  <Badge variant="outline" className="mb-1 text-[10px] border-emerald-500/30 text-emerald-300">Win of the Day</Badge>
                  <p className="text-sm">{growth.winOfTheDay}</p>
                </div>
                <div className="rounded-lg bg-amber-500/10 p-3 ring-1 ring-amber-500/20">
                  <Badge variant="outline" className="mb-1 text-[10px] border-amber-500/30 text-amber-300">Improve Tomorrow</Badge>
                  <p className="text-sm">{growth.improveTomorrow}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Category Performance</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {categoryStats.map((cat, i) => (
              <CategoryCard key={cat.id} category={cat} index={i} />
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Achievements</h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {achievements.map((a) => (
              <AchievementBadge key={a.id} achievement={a} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
