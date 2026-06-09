"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, Sparkles, Zap } from "lucide-react";
import { signOut } from "next-auth/react";
import { APP_NAV_ITEMS } from "@/lib/nav-items";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:z-40 border-r border-border/40 bg-card/40 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2.5 px-6 border-b border-border/40">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/25">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight">Priorix</span>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Focus OS</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {APP_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-violet-500/10 ring-1 ring-violet-500/20"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <Icon className={cn("relative h-4 w-4", isActive && "text-violet-400")} />
                <span className="relative">{item.label}</span>
                {item.highlight && (
                  <Sparkles className="relative ml-auto h-3.5 w-3.5 text-violet-400" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/40 p-4 space-y-3">
        {user.name && (
          <p className="truncate px-1 text-xs text-muted-foreground">{user.email}</p>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-foreground"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
