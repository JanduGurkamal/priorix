"use client";

import { useMemo, useState } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { TaskList } from "@/components/tasks/task-list";
import { TaskForm } from "@/components/tasks/task-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/store/use-app-store";
import type { Task, TaskSortField } from "@/types";

export default function TasksPage() {
  const categories = useAppStore((s) => s.categories);
  const allTasks = useAppStore((s) => s.tasks);
  const getFilteredTasks = useAppStore((s) => s.getFilteredTasks);
  const deleteTask = useAppStore((s) => s.deleteTask);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<TaskSortField>("focusScore");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const tasks = useMemo(
    () =>
      getFilteredTasks(
        {
          search: search || undefined,
          categoryId: categoryFilter !== "all" ? categoryFilter : undefined,
          status: statusFilter !== "all" ? (statusFilter as Task["status"]) : undefined,
          priority: priorityFilter !== "all" ? (priorityFilter as Task["priority"]) : undefined,
        },
        sortBy,
        false
      ),
    [allTasks, getFilteredTasks, search, categoryFilter, statusFilter, priorityFilter, sortBy]
  );

  return (
    <div>
      <DashboardHeader
        title="Tasks"
        subtitle="Manage, filter, and prioritize your work."
        showSearch
        searchValue={search}
        onSearchChange={setSearch}
      />

      <div className="space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[140px] h-9"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px] h-9"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[130px] h-9"><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                {(["low", "medium", "high", "critical"] as const).map((p) => (
                  <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as TaskSortField)}>
              <SelectTrigger className="w-[150px] h-9"><SelectValue placeholder="Sort by" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="focusScore">AI Score</SelectItem>
                <SelectItem value="dueDate">Due Date</SelectItem>
                <SelectItem value="urgency">Urgency</SelectItem>
                <SelectItem value="impact">Impact</SelectItem>
                <SelectItem value="manualOrder">Manual Order</SelectItem>
                <SelectItem value="createdAt">Created</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => { setEditingTask(null); setFormOpen(true); }}
            className="bg-violet-600 hover:bg-violet-500"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add Task
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">{tasks.length} task{tasks.length !== 1 ? "s" : ""}</p>

        <TaskList
          tasks={tasks}
          onEdit={(t) => { setEditingTask(t); setFormOpen(true); }}
          onDelete={setDeleteTarget}
          onAdd={() => { setEditingTask(null); setFormOpen(true); }}
        />
      </div>

      <TaskForm open={formOpen} onOpenChange={setFormOpen} task={editingTask} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Task"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => deleteTarget && deleteTask(deleteTarget.id)}
      />
    </div>
  );
}
