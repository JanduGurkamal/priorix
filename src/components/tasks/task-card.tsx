"use client";

import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { useState } from "react";
import { Calendar, Clock, MoreHorizontal, Pencil, Timer, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { FocusScoreBadge } from "@/components/tasks/focus-score-badge";
import { TaskTimer } from "@/components/time-log/task-timer";
import { TimeLogDialog } from "@/components/time-log/time-log-dialog";
import { useAppStore } from "@/store/use-app-store";
import { formatDuration, getTaskLoggedMinutes } from "@/lib/utils/time-log";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  index?: number;
}

export function TaskCard({ task: initialTask, onEdit, onDelete, index = 0 }: TaskCardProps) {
  const [logOpen, setLogOpen] = useState(false);
  const categories = useAppStore((s) => s.categories);
  const timeLogs = useAppStore((s) => s.timeLogs);
  const toggleComplete = useAppStore((s) => s.toggleTaskComplete);
  const task = useAppStore((s) => s.tasks.find((t) => t.id === initialTask.id)) ?? initialTask;
  const loggedMinutes = getTaskLoggedMinutes(timeLogs, task.id);
  const category = categories.find((c) => c.id === task.categoryId);
  const isCompleted = task.status === "completed";
  const subtaskProgress =
    task.subtasks.length > 0
      ? task.subtasks.filter((s) => s.completed).length / task.subtasks.length
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={cn(
        "group relative rounded-2xl border border-border/50 bg-card/60 p-4 backdrop-blur-sm transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5",
        isCompleted && "opacity-60"
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isCompleted}
          onCheckedChange={() => toggleComplete(task.id)}
          className="mt-1 border-violet-500/50 data-[state=checked]:bg-violet-600"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                className={cn(
                  "font-semibold tracking-tight truncate",
                  isCompleted && "line-through text-muted-foreground"
                )}
              >
                {task.title}
              </h3>
              {task.description && (
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{task.description}</p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(task)}>
                  <Pencil className="mr-2 h-4 w-4" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLogOpen(true)}>
                  <Timer className="mr-2 h-4 w-4" /> Log time
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete(task)} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            {category && (
              <Badge
                variant="outline"
                className="text-[10px]"
                style={{ borderColor: `${category.color}40`, color: category.color }}
              >
                {category.name}
              </Badge>
            )}
            {task.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px]">
                #{tag}
              </Badge>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {task.dueDate && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {format(parseISO(task.dueDate), "MMM d")}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {loggedMinutes > 0 ? (
                <>
                  <span className="text-violet-300">{formatDuration(loggedMinutes)}</span>
                  <span>/ {task.estimatedMinutes}m est.</span>
                </>
              ) : (
                <>{task.estimatedMinutes}m est.</>
              )}
            </span>
            <span>Impact {task.impact}/5</span>
            <span>Urgency {task.urgency}/5</span>
          </div>

          {!isCompleted && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <TaskTimer taskId={task.id} compact />
              <Button
                variant="outline"
                size="sm"
                className="h-7 border-border/50 px-2 text-xs"
                onClick={() => setLogOpen(true)}
              >
                <Timer className="mr-1 h-3 w-3" />
                Log time
              </Button>
            </div>
          )}

          {task.subtasks.length > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Subtasks</span>
                <span>{Math.round(subtaskProgress * 100)}%</span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted/50">
                <div
                  className="h-full rounded-full bg-violet-500 transition-all"
                  style={{ width: `${subtaskProgress * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {!isCompleted && (
          <div className="hidden sm:block shrink-0">
            <FocusScoreBadge score={task.focusScore} recommendation={task.aiRecommendation} showBar={false} size="sm" />
          </div>
        )}
      </div>

      <TimeLogDialog task={task} open={logOpen} onOpenChange={setLogOpen} />
    </motion.div>
  );
}
