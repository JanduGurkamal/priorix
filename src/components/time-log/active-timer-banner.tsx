"use client";

import { Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { useTimerTick } from "@/hooks/use-timer-tick";
import { formatTimerDisplay } from "@/lib/utils/time-log";

export function ActiveTimerBanner() {
  const activeTimer = useAppStore((s) => s.activeTimer);
  const tasks = useAppStore((s) => s.tasks);
  const stopTimer = useAppStore((s) => s.stopTimer);

  useTimerTick(!!activeTimer);

  if (!activeTimer) return null;

  const task = tasks.find((t) => t.id === activeTimer.taskId);
  const elapsedSeconds = Math.floor(
    (Date.now() - new Date(activeTimer.startedAt).getTime()) / 1000
  );

  return (
    <div className="sticky top-16 z-20 border-b border-emerald-500/30 bg-emerald-500/10 px-4 py-2 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-emerald-300">Focus timer running</p>
          <p className="truncate text-sm font-semibold">{task?.title ?? "Task"}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-lg font-bold text-emerald-300 tabular-nums">
            {formatTimerDisplay(elapsedSeconds)}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={stopTimer}
            className="border-emerald-500/40 hover:bg-emerald-500/20"
          >
            <Square className="mr-1 h-3.5 w-3.5" />
            Stop
          </Button>
        </div>
      </div>
    </div>
  );
}
