import * as LucideIcons from "lucide-react";
import { Folder, Award, type LucideIcon } from "lucide-react";

export function getLucideIcon(name: string): LucideIcon {
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  return icons[name] ?? Folder;
}

export function getAchievementIcon(name: string): LucideIcon {
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  return icons[name] ?? Award;
}
