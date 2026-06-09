"use client";

import { create } from "zustand";
import { format } from "date-fns";
import { enrichTask } from "@/lib/prioritization/focus-score";
import { scheduleWorkspaceSave } from "@/lib/client/persist-workspace";
import { todayDateString } from "@/lib/utils/time-log";
import type {
  Achievement,
  ActiveTimer,
  Category,
  ProductivityLog,
  Task,
  TaskFilters,
  TaskSortField,
  TimeLog,
  User,
  UserPreferences,
} from "@/types";
import type { WorkspaceData } from "@/lib/db/sync";

interface AppState {
  user: User;
  tasks: Task[];
  categories: Category[];
  logs: ProductivityLog[];
  timeLogs: TimeLog[];
  achievements: Achievement[];
  activeTimer: ActiveTimer | null;
  isHydrated: boolean;
  isLoading: boolean;
  syncError: string | null;

  loadFromServer: (data: WorkspaceData) => void;
  setLoading: (loading: boolean) => void;
  setSyncError: (error: string | null) => void;
  getSnapshot: () => WorkspaceData;
  addTimeLog: (entry: Omit<TimeLog, "id" | "createdAt">) => void;
  deleteTimeLog: (id: string) => void;
  startTimer: (taskId: string) => void;
  stopTimer: () => void;
  addTask: (task: Omit<Task, "id" | "focusScore" | "aiRecommendation" | "createdAt" | "updatedAt">) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addCategory: (category: Omit<Category, "id" | "createdAt">) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  getFilteredTasks: (filters: TaskFilters, sortBy: TaskSortField, sortAsc: boolean) => Task[];
}

const EMPTY_USER: User = {
  id: "",
  name: "",
  email: "",
  level: 1,
  xp: 0,
  preferences: {
    theme: "dark",
    dailyTaskGoal: 5,
    focusBlockMinutes: 90,
    showMotivationalQuotes: true,
    quoteCategories: ["Discipline", "Focus", "Execution"],
    enableAIRecommendations: true,
    productivityGoals: { weeklyTasks: 25, deepWorkHours: 12, streakTarget: 14 },
  },
};

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useAppStore = create<AppState>()((set, get) => ({
  user: EMPTY_USER,
  tasks: [],
  categories: [],
  logs: [],
  timeLogs: [],
  achievements: [],
  activeTimer: null,
  isHydrated: false,
  isLoading: true,
  syncError: null,

  loadFromServer: (data) => {
    set({
      user: data.user,
      tasks: data.tasks,
      categories: data.categories,
      logs: data.logs,
      timeLogs: data.timeLogs ?? [],
      achievements: data.achievements,
      isHydrated: true,
      isLoading: false,
      syncError: null,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setSyncError: (error) => set({ syncError: error, isLoading: false }),

  getSnapshot: () => {
    const s = get();
    return {
      user: s.user,
      tasks: s.tasks,
      categories: s.categories,
      logs: s.logs,
      timeLogs: s.timeLogs,
      achievements: s.achievements,
    };
  },

  addTimeLog: (entry) => {
    const log: TimeLog = {
      ...entry,
      id: generateId("tlog"),
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ timeLogs: [log, ...s.timeLogs] }));
    scheduleWorkspaceSave();
  },

  deleteTimeLog: (id) => {
    set((s) => ({ timeLogs: s.timeLogs.filter((l) => l.id !== id) }));
    scheduleWorkspaceSave();
  },

  startTimer: (taskId) => {
    set({ activeTimer: { taskId, startedAt: new Date().toISOString() } });
  },

  stopTimer: () => {
    const { activeTimer, user, tasks } = get();
    if (!activeTimer) return;

    const elapsedMs = Date.now() - new Date(activeTimer.startedAt).getTime();
    const minutes = Math.max(1, Math.round(elapsedMs / 60000));

    get().addTimeLog({
      userId: user.id,
      taskId: activeTimer.taskId,
      minutes,
      note: "",
      date: todayDateString(),
      source: "timer",
    });

    const task = tasks.find((t) => t.id === activeTimer.taskId);
    if (task && task.status === "pending") {
      get().updateTask(activeTimer.taskId, { status: "in_progress" });
    }

    set({ activeTimer: null });
    scheduleWorkspaceSave();
  },

  addTask: (taskData) => {
    const now = new Date().toISOString();
    const task = enrichTask({
      ...taskData,
      id: generateId("task"),
      createdAt: now,
      updatedAt: now,
    });
    set((s) => ({ tasks: [...s.tasks, task] }));
    scheduleWorkspaceSave();
  },

  updateTask: (id, updates) => {
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, ...updates, updatedAt: new Date().toISOString() };
        return enrichTask(updated);
      }),
    }));
    scheduleWorkspaceSave();
  },

  deleteTask: (id) => {
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== id),
      timeLogs: s.timeLogs.filter((l) => l.taskId !== id),
      activeTimer: s.activeTimer?.taskId === id ? null : s.activeTimer,
    }));
    scheduleWorkspaceSave();
  },

  toggleTaskComplete: (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const isCompleting = task.status !== "completed";
    const now = new Date().toISOString();
    const today = format(new Date(), "yyyy-MM-dd");

    set((s) => {
      const tasks = s.tasks.map((t) => {
        if (t.id !== id) return t;
        return enrichTask({
          ...t,
          status: isCompleting ? "completed" : "pending",
          completedAt: isCompleting ? now : null,
          updatedAt: now,
        });
      });

      let logs = [...s.logs];
      if (isCompleting) {
        const existingLog = logs.find((l) => l.date === today);
        if (existingLog) {
          logs = logs.map((l) =>
            l.date === today
              ? {
                  ...l,
                  tasksCompleted: l.tasksCompleted + 1,
                  totalFocusScore: l.totalFocusScore + task.focusScore,
                  productivityScore: Math.min(100, l.productivityScore + 8),
                }
              : l
          );
        } else {
          const lastStreak = logs.length > 0 ? logs[logs.length - 1].streakCount : 0;
          logs.push({
            id: generateId("log"),
            userId: s.user.id,
            date: today,
            tasksCompleted: 1,
            totalFocusScore: task.focusScore,
            productivityScore: 20,
            streakCount: lastStreak + 1,
            notes: "",
          });
        }
      }

      const xpGain = isCompleting ? 25 + task.impact * 10 : 0;
      const user = {
        ...s.user,
        xp: s.user.xp + xpGain,
        level: Math.floor((s.user.xp + xpGain) / 500) + 1,
      };

      return { tasks, logs, user };
    });
    scheduleWorkspaceSave();
  },

  toggleSubtask: (taskId, subtaskId) => {
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map((st) =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          ),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    scheduleWorkspaceSave();
  },

  addCategory: (catData) => {
    const category: Category = {
      ...catData,
      id: generateId("cat"),
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ categories: [...s.categories, category] }));
    scheduleWorkspaceSave();
  },

  updateCategory: (id, updates) => {
    set((s) => ({
      categories: s.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    scheduleWorkspaceSave();
  },

  deleteCategory: (id) => {
    set((s) => ({
      categories: s.categories.filter((c) => c.id !== id),
      tasks: s.tasks.map((t) =>
        t.categoryId === id ? { ...t, categoryId: s.categories[0]?.id ?? "" } : t
      ),
    }));
    scheduleWorkspaceSave();
  },

  updatePreferences: (prefs) => {
    set((s) => ({
      user: { ...s.user, preferences: { ...s.user.preferences, ...prefs } },
    }));
    scheduleWorkspaceSave();
  },

  getFilteredTasks: (filters, sortBy, sortAsc) => {
    let result = [...get().tasks];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    if (filters.categoryId) {
      result = result.filter((t) => t.categoryId === filters.categoryId);
    }
    if (filters.priority) {
      result = result.filter((t) => t.priority === filters.priority);
    }
    if (filters.status) {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.tags?.length) {
      result = result.filter((t) => filters.tags!.some((tag) => t.tags.includes(tag)));
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "focusScore":
          cmp = a.focusScore - b.focusScore;
          break;
        case "dueDate":
          cmp = (a.dueDate ?? "9999") > (b.dueDate ?? "9999") ? 1 : -1;
          break;
        case "urgency":
          cmp = a.urgency - b.urgency;
          break;
        case "impact":
          cmp = a.impact - b.impact;
          break;
        case "manualOrder":
          cmp = a.manualOrder - b.manualOrder;
          break;
        case "createdAt":
          cmp = a.createdAt > b.createdAt ? 1 : -1;
          break;
      }
      return sortAsc ? cmp : -cmp;
    });

    return result;
  },
}));
