"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppStore } from "@/store/use-app-store";
import type { Task, TaskPriority, TaskStatus } from "@/types";

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
}

const defaultForm = {
  title: "",
  description: "",
  categoryId: "",
  status: "pending" as TaskStatus,
  priority: "medium" as TaskPriority,
  urgency: 3,
  impact: 3,
  difficulty: 3,
  energyRequired: 3,
  estimatedMinutes: 60,
  dueDate: "",
  tags: "",
  notes: "",
  blocksOtherTasks: false,
};

export function TaskForm({ open, onOpenChange, task }: TaskFormProps) {
  const categories = useAppStore((s) => s.categories);
  const addTask = useAppStore((s) => s.addTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description,
        categoryId: task.categoryId,
        status: task.status,
        priority: task.priority,
        urgency: task.urgency,
        impact: task.impact,
        difficulty: task.difficulty,
        energyRequired: task.energyRequired,
        estimatedMinutes: task.estimatedMinutes,
        dueDate: task.dueDate ?? "",
        tags: task.tags.join(", "),
        notes: task.notes,
        blocksOtherTasks: task.blocksOtherTasks,
      });
    } else {
      setForm({ ...defaultForm, categoryId: categories[0]?.id ?? "" });
    }
  }, [task, categories, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const data = {
      title: form.title,
      description: form.description,
      categoryId: form.categoryId,
      status: form.status,
      priority: form.priority,
      urgency: form.urgency,
      impact: form.impact,
      difficulty: form.difficulty,
      energyRequired: form.energyRequired,
      estimatedMinutes: form.estimatedMinutes,
      dueDate: form.dueDate || null,
      completedAt: task?.completedAt ?? null,
      tags,
      subtasks: task?.subtasks ?? [],
      blocksOtherTasks: form.blocksOtherTasks,
      manualOrder: task?.manualOrder ?? 99,
      notes: form.notes,
    };

    if (task) {
      updateTask(task.id, data);
    } else {
      addTask(data);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border/50 bg-card/95 backdrop-blur-xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "New Task"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What needs to get done?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Add details..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as TaskPriority })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["low", "medium", "high", "critical"] as const).map((p) => (
                    <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedMinutes">Est. Minutes</Label>
              <Input
                id="estimatedMinutes"
                type="number"
                min={5}
                value={form.estimatedMinutes}
                onChange={(e) => setForm({ ...form, estimatedMinutes: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(["urgency", "impact", "difficulty", "energyRequired"] as const).map((field) => (
              <div key={field} className="space-y-2">
                <Label className="capitalize">{field.replace(/([A-Z])/g, " $1")} (1-5)</Label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: Number(e.target.value) })}
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="work, urgent, client"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
            <Label htmlFor="blocks">Blocks other tasks</Label>
            <Switch
              id="blocks"
              checked={form.blocksOtherTasks}
              onCheckedChange={(v) => setForm({ ...form, blocksOtherTasks: v })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-violet-600 hover:bg-violet-500">
              {task ? "Save Changes" : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
