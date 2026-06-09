"use client";

import { motion } from "framer-motion";
import type { Achievement } from "@/types";
import { getAchievementIcon } from "@/lib/utils/icons";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: "sm" | "md";
}

export function AchievementBadge({ achievement, size = "md" }: AchievementBadgeProps) {
  const unlocked = !!achievement.unlockedAt;
  const IconComponent = getAchievementIcon(achievement.icon);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.div
          whileHover={{ scale: unlocked ? 1.05 : 1 }}
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-xl p-3 ring-1 transition-colors",
            unlocked
              ? "bg-violet-500/10 ring-violet-500/30"
              : "bg-muted/20 ring-border/50 opacity-50 grayscale",
            size === "sm" ? "p-2" : "p-3"
          )}
        >
          <IconComponent className={cn("text-violet-400", size === "sm" ? "h-5 w-5" : "h-7 w-7")} />
          <span className={cn("text-center font-medium", size === "sm" ? "text-[10px]" : "text-xs")}>
            {achievement.title}
          </span>
        </motion.div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{achievement.title}</p>
        <p className="text-xs text-muted-foreground">{achievement.description}</p>
        <p className="text-xs text-violet-300 mt-1">+{achievement.xpReward} XP</p>
      </TooltipContent>
    </Tooltip>
  );
}
