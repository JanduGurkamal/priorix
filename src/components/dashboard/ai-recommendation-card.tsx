"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { generateLocalInsight } from "@/lib/ai/openai";
import { useAppStore } from "@/store/use-app-store";

export function AIRecommendationCard() {
  const tasks = useAppStore((s) => s.tasks);
  const insight = generateLocalInsight(tasks);
  const topTask = tasks.find((t) => t.id === insight.topTaskId);

  return (
    <Card className="border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-card/60 to-indigo-500/5 backdrop-blur-sm overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-violet-400" />
          AI Focus Recommendation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {topTask ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-lg font-semibold tracking-tight">{topTask.title}</p>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{insight.reason}</p>
            <div className="mt-3 grid gap-2 text-xs">
              <div className="rounded-lg bg-background/40 p-2.5 ring-1 ring-border/50">
                <span className="font-medium text-violet-300">Time Block:</span> {insight.timeBlock}
              </div>
              <div className="rounded-lg bg-background/40 p-2.5 ring-1 ring-border/50">
                <span className="font-medium text-amber-300">Quick Action:</span> {insight.quickAction}
              </div>
            </div>
          </motion.div>
        ) : (
          <p className="text-sm text-muted-foreground">{insight.reason}</p>
        )}
        <Button asChild variant="outline" size="sm" className="w-full border-violet-500/30 hover:bg-violet-500/10">
          <Link href="/ai-coach">
            Full AI Analysis <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
