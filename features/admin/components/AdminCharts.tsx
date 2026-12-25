"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";

import { useT } from "@/hooks/useT";

interface BarChartProps {
  data: { date: string; visits: number }[];
  height?: number;
}

export function AdminBarChart({ data, height = 280 }: BarChartProps) {
  const { t } = useT();

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs text-[var(--text-muted)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)]"
        style={{ height }}
      >
        {t("admin.noData")}
      </div>
    );
  }

  return (
    <ResponsiveContainer height={height} width="100%">
      <BarChart
        data={data}
        margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
      >
        <CartesianGrid stroke="var(--border-default)" strokeDasharray="3 3" />
        <XAxis
          axisLine={false}
          dataKey="date"
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          tickLine={false}
        />
        <YAxis
          axisLine={false}
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          labelStyle={{ color: "var(--text-primary)" }}
        />
        <Bar
          dataKey="visits"
          fill="var(--accent)"
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface DonutChartProps {
  data: Record<string, number>;
  colors?: Record<string, string>;
  height?: number;
}

const DEFAULT_COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#6b7280",
  "#ec4899",
  "#06b6d4",
];

export function AdminDonutChart({
  data,
  colors,
  height = 200,
}: DonutChartProps) {
  const { t } = useT();
  const entries = Object.entries(data);
  const total = entries.reduce((a, [, v]) => a + v, 0);

  if (total === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs text-[var(--text-muted)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)]"
        style={{ height }}
      >
        {t("admin.noData")}
      </div>
    );
  }

  const chartData = entries.map(([name, value]) => ({ name, value }));

  return (
    <ResponsiveContainer height={height} width="100%">
      <PieChart>
        <Pie
          cx="50%"
          cy="50%"
          data={chartData}
          dataKey="value"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={3}
        >
          {chartData.map((entry, i) => (
            <Cell
              key={entry.name}
              fill={
                colors?.[entry.name] ??
                DEFAULT_COLORS[i % DEFAULT_COLORS.length]
              }
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: "8px",
            fontSize: "12px",
          }}
        />
        <Legend
          iconSize={8}
          iconType="circle"
          wrapperStyle={{ fontSize: "11px" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

interface HorizontalBarChartProps {
  data: { path: string; visits: number }[];
  height?: number;
}

export function AdminHorizontalBarChart({
  data,
  height = 200,
}: HorizontalBarChartProps) {
  const { t } = useT();

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs text-[var(--text-muted)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)]"
        style={{ height }}
      >
        {t("admin.noData")}
      </div>
    );
  }

  return (
    <ResponsiveContainer height={height} width="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
      >
        <CartesianGrid
          horizontal={false}
          stroke="var(--border-default)"
          strokeDasharray="3 3"
        />
        <XAxis
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          type="number"
        />
        <YAxis
          axisLine={false}
          dataKey="path"
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          tickLine={false}
          type="category"
          width={120}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: "8px",
            fontSize: "12px",
          }}
        />
        <Bar
          dataKey="visits"
          fill="var(--accent)"
          maxBarSize={18}
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface AreaChartProps {
  data: { date: string; value: number }[];
  height?: number;
  color?: string;
  label?: string;
}

export function AdminAreaChart({
  data,
  height = 280,
  color = "#8b5cf6",
  label = "Value",
}: AreaChartProps) {
  const { t } = useT();

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs text-[var(--text-muted)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)]"
        style={{ height }}
      >
        {t("admin.noData")}
      </div>
    );
  }

  return (
    <ResponsiveContainer height={height} width="100%">
      <AreaChart
        data={data}
        margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
      >
        <defs>
          <linearGradient id={`gradient-${label}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border-default)" strokeDasharray="3 3" />
        <XAxis
          axisLine={false}
          dataKey="date"
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          tickLine={false}
        />
        <YAxis
          axisLine={false}
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: "8px",
            fontSize: "12px",
          }}
        />
        <Area
          dataKey="value"
          fill={`url(#gradient-${label})`}
          stroke={color}
          strokeWidth={2}
          type="monotone"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
