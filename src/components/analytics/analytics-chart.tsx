"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartCard({ title, children, className }: ChartCardProps) {
  return (
    <Card className={`border-border/50 bg-card/60 backdrop-blur-sm ${className ?? ""}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

interface WeeklyProgressChartProps {
  data: { day: string; completed: number; score: number }[];
}

export function WeeklyProgressChart({ data }: WeeklyProgressChartProps) {
  return (
    <ChartCard title="Weekly Progress">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.3)" />
          <YAxis tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.3)" />
          <Tooltip
            contentStyle={{
              background: "rgba(15,15,20,0.9)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
            }}
          />
          <Area
            type="monotone"
            dataKey="completed"
            stroke="#8b5cf6"
            fill="url(#colorCompleted)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface PriorityDistributionChartProps {
  data: { name: string; value: number; fill: string }[];
}

export function PriorityDistributionChart({ data }: PriorityDistributionChartProps) {
  return (
    <ChartCard title="Priority Distribution">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data.filter((d) => d.value > 0)}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "rgba(15,15,20,0.9)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs">
            <div className="h-2.5 w-2.5 rounded-full" style={{ background: d.fill }} />
            {d.name} ({d.value})
          </div>
        ))}
      </div>
    </ChartCard>
  );
}

interface FocusScoreTrendChartProps {
  data: { day: string; focus: number }[];
}

export function FocusScoreTrendChart({ data }: FocusScoreTrendChartProps) {
  return (
    <ChartCard title="Focus Score Trend">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.3)" />
          <YAxis tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.3)" />
          <Tooltip
            contentStyle={{
              background: "rgba(15,15,20,0.9)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
            }}
          />
          <Bar dataKey="focus" fill="#6366f1" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
