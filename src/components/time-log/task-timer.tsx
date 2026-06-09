"use client";

import { Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { useTimerTick } from "@/hooks/use-timer-tick";
import { formatTimerDisplay } from "@/lib/utils/time-log";
import { cn } from "@/lib/utils";

interface TaskTimerProps {
  taskId: string;
  compact?: boolean;
}

export function TaskTimer({ taskId, compact }: TaskTimerProps) {
  const activeTimer = useAppStore((s) => s.activeTimer);
  const startTimer = useAppStore((s) => s.startTimer);
  const stopTimer = useAppStore((s) => s.stopTimer);

  const isThisTask = activeTimer?.taskId === taskId;
  const isOtherRunning = activeTimer !== null && !isThisTask;

  useTimerTick(isThisTask);

  const elapsedSeconds = isThisTask
    ? Math.floor((Date.now() - new Date(activeTimer.startedAt).getTime()) / 1000)
    : 0;

  if (isThisTask) {
    return (
      <Button
        size={compact ? "sm" : "default"}
        variant="outline"
        onClick={stopTimer}
        className={cn(
          "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
          compact && "h-7 px-2 text-xs"
        )}
      >
        <Square className={cn("mr-1", compact ? "h-3 w-3" : "h-3.5 w-3.5")} />
        {formatTimerDisplay(elapsedSeconds)}
      </Button>
    );
  }

  return (
    <Button
      size={compact ? "sm" : "default"}
      variant="outline"
      disabled={isOtherRunning}
      onClick={() => startTimer(taskId)}
      className={cn(
        "border-violet-500/30 hover:bg-violet-500/10",
        compact && "h-7 px-2 text-xs"
      )}
      title={isOtherRunning ? "Stop the other timer first" : "Start focus timer"}
    >
      <Play className={cn("mr-1", compact ? "h-3 w-3" : "h-3.5 w-3.5")} />
      {compact ? "Timer" : "Start timer"}
    </Button>
  );
}
