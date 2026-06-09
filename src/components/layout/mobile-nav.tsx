"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Brain, LayoutDashboard, ListTodo } from "lucide-react";
import { cn } from "@/lib/utils";
import { MobileNavSheet } from "@/components/layout/mobile-nav-sheet";

const mainNav = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/ai-coach", label: "Coach", icon: Brain },
  { href: "/analytics", label: "Stats", icon: BarChart3 },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] border-t border-border/40 bg-card/95 shadow-[0_-4px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:hidden">
      <div className="flex items-center justify-around px-1 py-2 safe-area-pb">
        {mainNav.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-colors",
                isActive ? "text-violet-400" : "text-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <div className="flex min-w-0 flex-1 justify-center">
          <MobileNavSheet showLabel />
        </div>
      </div>
    </nav>
  );
}
