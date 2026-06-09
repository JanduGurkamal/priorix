"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  AI_RECOMMENDATION_COLORS,
  AI_RECOMMENDATION_LABELS,
} from "@/lib/prioritization/focus-score";
import type { AIRecommendation } from "@/types";

interface FocusScoreBadgeProps {
  score: number;
  recommendation?: AIRecommendation;
  showBar?: boolean;
  size?: "sm" | "md" | "lg";
}

function getScoreColor(score: number) {
  if (score >= 75) return "from-violet-500 to-indigo-500";
  if (score >= 50) return "from-amber-500 to-orange-500";
  return "from-slate-500 to-slate-600";
}

export function FocusScoreBadge({
  score,
  recommendation,
  showBar = true,
  size = "md",
}: FocusScoreBadgeProps) {
  const sizeClasses = { sm: "text-xs", md: "text-sm", lg: "text-base" };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "flex items-center justify-center rounded-lg bg-gradient-to-br font-bold text-white shadow-sm",
            getScoreColor(score),
            size === "sm" ? "h-7 w-7 text-xs" : size === "md" ? "h-9 w-9 text-sm" : "h-11 w-11 text-base"
          )}
        >
          {score}
        </div>
        <div>
          <p className={cn("font-medium", sizeClasses[size])}>Focus Score</p>
          {recommendation && (
            <span
              className={cn(
                "inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-medium",
                AI_RECOMMENDATION_COLORS[recommendation]
              )}
            >
              {AI_RECOMMENDATION_LABELS[recommendation]}
            </span>
          )}
        </div>
      </div>
      {showBar && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/50">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={cn("h-full rounded-full bg-gradient-to-r", getScoreColor(score))}
          />
        </div>
      )}
    </div>
  );
}
