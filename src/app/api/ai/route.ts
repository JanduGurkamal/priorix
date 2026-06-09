import { NextRequest, NextResponse } from "next/server";
import {
  analyzeTaskPriorities,
  generateDailyPlan,
  generateMotivationalQuote,
  generateProductivityInsight,
  suggestTaskBreakdown,
} from "@/lib/ai/openai";
import type { Task } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, tasks, task, logs } = body as {
      action: string;
      tasks?: Task[];
      task?: Task;
      logs?: { date: string; tasksCompleted: number; productivityScore: number }[];
    };

    switch (action) {
      case "daily-plan":
        return NextResponse.json({ data: await generateDailyPlan(tasks ?? []) });
      case "analyze-priorities":
        return NextResponse.json({ data: await analyzeTaskPriorities(tasks ?? []) });
      case "task-breakdown":
        if (!task) return NextResponse.json({ error: "Task required" }, { status: 400 });
        return NextResponse.json({ data: await suggestTaskBreakdown(task) });
      case "productivity-insight":
        return NextResponse.json({
          data: await generateProductivityInsight(tasks ?? [], logs ?? []),
        });
      case "motivational-quote":
        return NextResponse.json({ data: await generateMotivationalQuote() });
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "AI request failed" }, { status: 500 });
  }
}
