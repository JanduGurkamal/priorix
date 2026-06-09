"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Clock, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/use-app-store";
import { formatDuration, getTaskLoggedMinutes, todayDateString } from "@/lib/utils/time-log";
import type { Task } from "@/types";

interface TimeLogDialogProps {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TimeLogDialog({ task, open, onOpenChange }: TimeLogDialogProps) {
  const user = useAppStore((s) => s.user);
  const timeLogs = useAppStore((s) => s.timeLogs);
  const addTimeLog = useAppStore((s) => s.addTimeLog);
  const deleteTimeLog = useAppStore((s) => s.deleteTimeLog);

  const [minutes, setMinutes] = useState(30);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayDateString());

  const taskLogs = timeLogs.filter((l) => l.taskId === task.id);
  const totalLogged = getTaskLoggedMinutes(timeLogs, task.id);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (minutes < 1) return;

    addTimeLog({
      userId: user.id,
      taskId: task.id,
      minutes,
      note: note.trim(),
      date,
      source: "manual",
    });

    setNote("");
    setMinutes(30);
    setDate(todayDateString());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border/50 bg-card/95 backdrop-blur-xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4 text-violet-400" />
            Time log
          </DialogTitle>
          <p className="text-sm text-muted-foreground truncate">{task.title}</p>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-xl bg-violet-500/10 p-3 ring-1 ring-violet-500/20">
          <div>
            <p className="text-xs text-muted-foreground">Total logged</p>
            <p className="text-lg font-semibold">{formatDuration(totalLogged)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Estimated</p>
            <p className="text-lg font-semibold">{formatDuration(task.estimatedMinutes)}</p>
          </div>
        </div>

        <form onSubmit={handleAdd} className="space-y-3 rounded-xl border border-border/50 p-4">
          <p className="text-sm font-medium">Log time manually</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="log-minutes">Minutes</Label>
              <Input
                id="log-minutes"
                type="number"
                min={1}
                max={480}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="log-date">Date</Label>
              <Input
                id="log-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="log-note">Note (optional)</Label>
            <Textarea
              id="log-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What did you work on?"
              rows={2}
            />
          </div>
          <Button type="submit" size="sm" className="w-full bg-violet-600 hover:bg-violet-500">
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add entry
          </Button>
        </form>

        <div className="space-y-2">
          <p className="text-sm font-medium">History ({taskLogs.length})</p>
          {taskLogs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border/50 py-6 text-center text-sm text-muted-foreground">
              No time logged yet
            </p>
          ) : (
            <ul className="max-h-48 space-y-2 overflow-y-auto">
              {taskLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-border/50 bg-background/40 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{formatDuration(log.minutes)}</span>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {log.source}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {format(parseISO(log.date), "MMM d, yyyy")}
                    </p>
                    {log.note && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{log.note}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteTimeLog(log.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
