"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { CategoryCard } from "@/components/categories/category-card";
import { CategoryManager } from "@/components/categories/category-manager";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { getCategoryStats } from "@/lib/utils/analytics";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const categories = useAppStore((s) => s.categories);
  const tasks = useAppStore((s) => s.tasks);
  const deleteCategory = useAppStore((s) => s.deleteCategory);

  const [managerOpen, setManagerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const stats = getCategoryStats(categories, tasks);

  return (
    <div>
      <DashboardHeader
        title="Categories"
        subtitle="Organize your work into focused areas."
      />

      <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex justify-end">
          <Button
            onClick={() => { setEditingCategory(null); setManagerOpen(true); }}
            className="bg-violet-600 hover:bg-violet-500"
          >
            <Plus className="mr-1.5 h-4 w-4" /> New Category
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((cat, i) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              index={i}
              onClick={() => { setEditingCategory(cat); setManagerOpen(true); }}
            />
          ))}
        </div>
      </div>

      <CategoryManager
        open={managerOpen}
        onOpenChange={setManagerOpen}
        category={editingCategory}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Tasks will be reassigned.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => deleteTarget && deleteCategory(deleteTarget.id)}
      />
    </div>
  );
}
