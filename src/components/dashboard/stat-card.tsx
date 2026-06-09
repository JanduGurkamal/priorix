"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  accent?: string;
  index?: number;
}

export function StatCard({ label, value, icon: Icon, trend, accent = "violet", index = 0 }: StatCardProps) {
  const accentColors: Record<string, string> = {
    violet: "from-violet-500/20 to-indigo-500/10 text-violet-400",
    emerald: "from-emerald-500/20 to-teal-500/10 text-emerald-400",
    amber: "from-amber-500/20 to-orange-500/10 text-amber-400",
    rose: "from-rose-500/20 to-pink-500/10 text-rose-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <Card className="border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
              {trend && <p className="mt-1 text-xs text-muted-foreground">{trend}</p>}
            </div>
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br", accentColors[accent])}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
