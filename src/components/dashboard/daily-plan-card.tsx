"use client";

import { useEffect, useState } from "react";
import { Sun, Sunset, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateDailyPlan, type DailyPlan } from "@/lib/ai/openai";
import { useAppStore } from "@/store/use-app-store";
import { LoadingState } from "@/components/shared/loading-state";

export function DailyPlanCard() {
  const tasks = useAppStore((s) => s.tasks);
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateDailyPlan(tasks).then((p) => {
      setPlan(p);
      setLoading(false);
    });
  }, [tasks]);

  if (loading) return <LoadingState message="Building your daily plan..." />;

  if (!plan) return null;

  return (
    <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-base">Today&apos;s Focus Plan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-xl bg-violet-500/10 p-4 ring-1 ring-violet-500/20">
          <p className="text-xs font-medium uppercase tracking-widest text-violet-300">Do Now</p>
          <p className="mt-1 font-semibold">{plan.topTaskNow.taskTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{plan.topTaskNow.reason}</p>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {plan.topTaskNow.timeBlock}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-amber-300">
              <Sun className="h-3.5 w-3.5" /> Morning
            </div>
            <ul className="space-y-1">
              {plan.morningBlock.map((t) => (
                <li key={t} className="text-sm text-muted-foreground truncate">• {t}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-indigo-300">
              <Sunset className="h-3.5 w-3.5" /> Afternoon
            </div>
            <ul className="space-y-1">
              {plan.afternoonBlock.map((t) => (
                <li key={t} className="text-sm text-muted-foreground truncate">• {t}</li>
              ))}
            </ul>
          </div>
        </div>

        {plan.overloadWarning && (
          <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300 ring-1 ring-rose-500/20">
            ⚠ {plan.overloadWarning}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
