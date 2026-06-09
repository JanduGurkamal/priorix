"use client";

import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { getLucideIcon } from "@/lib/utils/icons";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Category } from "@/types";

interface CategoryCardProps {
  category: Category & {
    taskCount: number;
    completedCount: number;
    completionPercentage: number;
    trend: "up" | "down" | "stable";
  };
  onClick?: () => void;
  index?: number;
}

export function CategoryCard({ category, onClick, index = 0 }: CategoryCardProps) {
  const IconComponent = getLucideIcon(category.icon);

  const TrendIcon =
    category.trend === "up" ? TrendingUp : category.trend === "down" ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        className="cursor-pointer border-border/50 bg-card/60 backdrop-blur-sm transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
        onClick={onClick}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl ring-1"
              style={{ backgroundColor: `${category.color}15`, boxShadow: `inset 0 0 0 1px ${category.color}30` }}
            >
              <IconComponent className="h-5 w-5" style={{ color: category.color }} />
            </div>
            <div className={`flex items-center gap-1 text-xs ${
              category.trend === "up" ? "text-emerald-400" : category.trend === "down" ? "text-rose-400" : "text-muted-foreground"
            }`}>
              <TrendIcon className="h-3.5 w-3.5" />
              {category.trend}
            </div>
          </div>

          <h3 className="mt-4 font-semibold tracking-tight">{category.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{category.description}</p>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">
                {category.completedCount}/{category.taskCount} tasks
              </span>
              <span className="font-medium">{category.completionPercentage}%</span>
            </div>
            <Progress value={category.completionPercentage} className="h-1.5" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
