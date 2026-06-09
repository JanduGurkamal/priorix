"use client";

import { useEffect, useState } from "react";
import { Brain, Sparkles, Wand2, Lightbulb } from "lucide-react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DailyPlanCard } from "@/components/dashboard/daily-plan-card";
import { LoadingState } from "@/components/shared/loading-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import {
  analyzeTaskPriorities,
  generateProductivityInsight,
  suggestTaskBreakdown,
  generateLocalInsight,
} from "@/lib/ai/openai";
import { AI_RECOMMENDATION_LABELS } from "@/lib/prioritization/focus-score";

export default function AICoachPage() {
  const tasks = useAppStore((s) => s.tasks);
  const logs = useAppStore((s) => s.logs);
  const [analysis, setAnalysis] = useState<Awaited<ReturnType<typeof analyzeTaskPriorities>> | null>(null);
  const [insight, setInsight] = useState<Awaited<ReturnType<typeof generateProductivityInsight>> | null>(null);
  const [breakdown, setBreakdown] = useState<Awaited<ReturnType<typeof suggestTaskBreakdown>> | null>(null);
  const [loading, setLoading] = useState(true);

  const localInsight = generateLocalInsight(tasks);
  const topTask = tasks.find((t) => t.id === localInsight.topTaskId) ?? tasks.find((t) => t.status !== "completed");
  const topTaskId = topTask?.id;

  useEffect(() => {
    const task = topTaskId ? tasks.find((t) => t.id === topTaskId) : undefined;
    Promise.all([
      analyzeTaskPriorities(tasks),
      generateProductivityInsight(tasks, logs),
      task ? suggestTaskBreakdown(task) : Promise.resolve(null),
    ]).then(([a, i, b]) => {
      setAnalysis(a);
      setInsight(i);
      setBreakdown(b);
      setLoading(false);
    });
  }, [tasks, logs, topTaskId]);

  if (loading) {
    return (
      <div>
        <DashboardHeader title="AI Coach" subtitle="Your personal productivity strategist." />
        <LoadingState message="Analyzing your task portfolio..." />
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title="AI Coach"
        subtitle="Intelligent prioritization, daily plans, and productivity insights."
      />

      <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 p-6 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20 ring-1 ring-violet-500/30">
              <Brain className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Priorix AI Strategist</h2>
              <p className="text-sm text-muted-foreground">
                {process.env.NEXT_PUBLIC_OPENAI_ENABLED === "true"
                  ? "Connected to OpenAI"
                  : "Running local intelligence — add OPENAI_API_KEY for live AI"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-violet-400" />
                Top Priority Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {analysis?.rankedTasks?.map((item: { taskTitle: string; score: number; reason: string }, i: number) => (
                <div key={i} className="flex items-start gap-3 rounded-xl border border-border/50 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-500/20 text-xs font-bold text-violet-300">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-sm">{item.taskTitle}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.reason}</p>
                    <Badge variant="outline" className="mt-1.5 text-[10px]">Score: {item.score}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                Productivity Insight
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed">{insight?.insight}</p>
              <div className="rounded-lg bg-background/40 p-3 ring-1 ring-border/50">
                <p className="text-xs font-medium text-violet-300">Recommendation</p>
                <p className="text-sm mt-1">{insight?.recommendation}</p>
              </div>
              <div className="rounded-lg bg-background/40 p-3 ring-1 ring-border/50">
                <p className="text-xs font-medium text-amber-300">Discipline Tip</p>
                <p className="text-sm mt-1">{insight?.disciplineTip}</p>
              </div>
              <Badge variant="outline" className="capitalize">
                Trend: {insight?.trend}
              </Badge>
            </CardContent>
          </Card>
        </div>

        <DailyPlanCard />

        {topTask && breakdown && (
          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wand2 className="h-4 w-4 text-indigo-400" />
                Task Breakdown: {topTask.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-indigo-500/10 p-3 ring-1 ring-indigo-500/20">
                <p className="text-xs font-medium text-indigo-300">Improved Wording</p>
                <p className="text-sm mt-1 font-medium">{breakdown.improvedTitle}</p>
              </div>
              <div className="space-y-2">
                {breakdown.subtasks?.map((st: { title: string; estimatedMinutes: number }, i: number) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                    <span className="text-sm">{st.title}</span>
                    <Badge variant="secondary" className="text-[10px]">{st.estimatedMinutes}m</Badge>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{breakdown.reasoning}</p>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 sm:grid-cols-3">
          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle className="text-sm">Quick Wins</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {analysis?.quickWins?.map((t: string) => (
                  <li key={t} className="text-sm text-muted-foreground truncate">• {t}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle className="text-sm">Deep Work</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {analysis?.deepWorkCandidates?.map((t: string) => (
                  <li key={t} className="text-sm text-muted-foreground truncate">• {t}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle className="text-sm">Delegate</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {analysis?.delegationCandidates?.length > 0 ? (
                  analysis.delegationCandidates.map((t: string) => (
                    <li key={t} className="text-sm text-muted-foreground truncate">• {t}</li>
                  ))
                ) : (
                  <li className="text-sm text-muted-foreground">No delegation candidates</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        {localInsight.tasksToAvoid.length > 0 && (
          <Card className="border-rose-500/20 bg-rose-500/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base text-rose-300">Tasks to Avoid Today</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1">
                {localInsight.tasksToAvoid.map((t) => (
                  <li key={t} className="text-sm text-muted-foreground">• {t}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-2">
          {tasks
            .filter((t) => t.status !== "completed")
            .slice(0, 8)
            .map((t) => (
              <Badge key={t.id} variant="outline" className="text-xs">
                {t.title.slice(0, 30)}… — {AI_RECOMMENDATION_LABELS[t.aiRecommendation]}
              </Badge>
            ))}
        </div>
      </div>
    </div>
  );
}
