"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StreakCardProps {
  streak: number;
  level: number;
  xp: number;
  xpToNext: number;
}

export function StreakCard({ streak, level, xp, xpToNext }: StreakCardProps) {
  const xpProgress = xpToNext > 0 ? ((500 - xpToNext) / 500) * 100 : 100;

  return (
    <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 shadow-lg shadow-orange-500/20"
            >
              <Flame className="h-6 w-6 text-white" />
            </motion.div>
            <div>
              <p className="text-3xl font-bold">{streak}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-violet-300">Level {level}</p>
            <p className="text-xs text-muted-foreground">{xp} XP</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Next level</span>
            <span>{xpToNext} XP to go</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted/50">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
