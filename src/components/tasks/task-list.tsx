"use client";

import { TaskCard } from "@/components/tasks/task-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ListTodo } from "lucide-react";
import type { Task } from "@/types";

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onAdd?: () => void;
}

export function TaskList({ tasks, onEdit, onDelete, onAdd }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ListTodo}
        title="No tasks found"
        description="Create a new task or adjust your filters to see more results."
        actionLabel="Add Task"
        onAction={onAdd}
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-1 lg:grid-cols-2">
      {tasks.map((task, i) => (
        <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} index={i} />
      ))}
    </div>
  );
}
