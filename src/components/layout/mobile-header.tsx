"use client";

import { Zap } from "lucide-react";
import { MobileNavSheet } from "@/components/layout/mobile-nav-sheet";

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border/40 bg-background/90 px-4 backdrop-blur-xl safe-area-pt lg:hidden">
      <MobileNavSheet />
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="truncate text-base font-bold tracking-tight">Priorix</span>
      </div>
    </header>
  );
}
