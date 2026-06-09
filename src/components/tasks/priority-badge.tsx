import { Badge } from "@/components/ui/badge";
import type { TaskPriority } from "@/types";
import { cn } from "@/lib/utils";

const styles: Record<TaskPriority, string> = {
  critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  high: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  medium: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  low: "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

const labels: Record<TaskPriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function PriorityBadge({ priority, className }: { priority: TaskPriority; className?: string }) {
  return (
    <Badge variant="outline" className={cn("text-[10px] font-medium uppercase tracking-wide", styles[priority], className)}>
      {labels[priority]}
    </Badge>
  );
}
