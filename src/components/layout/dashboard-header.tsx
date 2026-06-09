"use client";

import { format } from "date-fns";
import { Bell, Search } from "lucide-react";
import { useAppStore } from "@/store/use-app-store";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function DashboardHeader({
  title,
  subtitle,
  showSearch,
  searchValue,
  onSearchChange,
}: DashboardHeaderProps) {
  const user = useAppStore((s) => s.user);
  const today = format(new Date(), "EEEE, MMMM d");

  return (
    <header className="sticky top-0 z-30 border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-violet-400/80">{today}</p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {showSearch && onSearchChange && (
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-56 pl-9 bg-card/50 border-border/50"
              />
            </div>
          )}

          <button className="relative rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-500" />
          </button>

          <div className="flex items-center gap-2.5 rounded-xl bg-card/50 px-3 py-1.5 ring-1 ring-border/50">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-violet-500/20 text-violet-300 text-xs font-semibold">
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:block">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 py-0">
                Level {user.level}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
