"use client";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/store/use-app-store";
import { useTheme } from "@/providers/theme-provider";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  const user = useAppStore((s) => s.user);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const { theme, setTheme } = useTheme();
  const prefs = user.preferences;

  return (
    <div>
      <DashboardHeader
        title="Settings"
        subtitle="Customize your Priorix experience."
      />

      <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={user.name} readOnly className="bg-muted/30" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user.email} readOnly className="bg-muted/30" />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Level {user.level}</Badge>
              <Badge variant="secondary">{user.xp} XP</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
            <CardDescription>Theme and display preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Theme</Label>
              <Select value={theme} onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}>
                <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Productivity Goals</CardTitle>
            <CardDescription>Set targets to track your progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Daily Task Goal</Label>
              <Input
                type="number"
                min={1}
                max={20}
                value={prefs.dailyTaskGoal}
                onChange={(e) => updatePreferences({ dailyTaskGoal: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Focus Block (minutes)</Label>
              <Input
                type="number"
                min={25}
                max={180}
                step={5}
                value={prefs.focusBlockMinutes}
                onChange={(e) => updatePreferences({ focusBlockMinutes: Number(e.target.value) })}
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Weekly Tasks Target</Label>
              <Input
                type="number"
                value={prefs.productivityGoals.weeklyTasks}
                onChange={(e) =>
                  updatePreferences({
                    productivityGoals: {
                      ...prefs.productivityGoals,
                      weeklyTasks: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Deep Work Hours / Week</Label>
              <Input
                type="number"
                value={prefs.productivityGoals.deepWorkHours}
                onChange={(e) =>
                  updatePreferences({
                    productivityGoals: {
                      ...prefs.productivityGoals,
                      deepWorkHours: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">AI Settings</CardTitle>
            <CardDescription>Configure AI-powered recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>AI Recommendations</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Enable smart prioritization suggestions</p>
              </div>
              <Switch
                checked={prefs.enableAIRecommendations}
                onCheckedChange={(v) => updatePreferences({ enableAIRecommendations: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Daily Quotes</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Show motivational quotes on dashboard</p>
              </div>
              <Switch
                checked={prefs.showMotivationalQuotes}
                onCheckedChange={(v) => updatePreferences({ showMotivationalQuotes: v })}
              />
            </div>
            <div className="rounded-lg bg-muted/30 p-4 text-sm">
              <p className="font-medium">OpenAI API</p>
              <p className="text-muted-foreground text-xs mt-1">
                Set <code className="text-violet-300">OPENAI_API_KEY</code> in your <code>.env</code> file to enable live AI coaching. The app works with intelligent local fallbacks until then.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
