"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, Sparkles, Zap } from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { APP_NAV_ITEMS } from "@/lib/nav-items";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileNavSheetProps {
  triggerClassName?: string;
  showLabel?: boolean;
}

export function MobileNavSheet({ triggerClassName, showLabel = false }: MobileNavSheetProps) {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size={showLabel ? "default" : "icon"}
          className={cn(
            "shrink-0 text-foreground hover:bg-accent/50",
            showLabel &&
              "h-auto min-w-0 flex-1 flex-col gap-0.5 rounded-lg px-2 py-1.5 text-[10px] font-medium text-muted-foreground hover:text-violet-400",
            !showLabel && "hover:bg-accent/50",
            triggerClassName
          )}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5 shrink-0" />
          {showLabel && <span className="truncate">Menu</span>}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex h-full w-[min(100vw-3rem,20rem)] flex-col border-border/40 bg-card/95 p-0 backdrop-blur-xl"
      >
        <SheetHeader className="border-b border-border/40 px-4 py-4 text-left">
          <SheetTitle className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/25">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">Priorix</span>
              <p className="text-[10px] font-normal uppercase tracking-widest text-muted-foreground">
                Focus OS
              </p>
            </div>
          </SheetTitle>
        </SheetHeader>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {APP_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-violet-500/10 text-foreground ring-1 ring-violet-500/20"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive && "text-violet-400")} />
                  <span>{item.label}</span>
                  {item.highlight && <Sparkles className="ml-auto h-3.5 w-3.5 text-violet-400" />}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 border-t border-border/40 p-4">
          {user.email && (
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
      </SheetContent>
    </Sheet>
  );
}
