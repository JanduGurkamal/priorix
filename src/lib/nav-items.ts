import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Brain,
  Calendar,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Settings,
  Timer,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export const APP_NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/time-log", label: "Time Log", icon: Timer },
  { href: "/categories", label: "Categories", icon: FolderKanban },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/ai-coach", label: "AI Coach", icon: Brain, highlight: true },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/settings", label: "Settings", icon: Settings },
];
