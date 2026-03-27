"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { BrandMention } from "@/types/analysis";

interface MarketShareChartProps {
  mentions: BrandMention[];
}

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
  "#84cc16",
  "#f97316",
];

export function MarketShareChart({ mentions }: MarketShareChartProps) {
  const topMentions = [...mentions]
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const otherCount = mentions
    .slice(8)
    .reduce((sum, m) => sum + m.count, 0);

  const chartData = [
    ...topMentions.map((m) => ({
      name: m.brand,
      value: m.count,
      isTarget: m.isTarget,
    })),
    ...(otherCount > 0
      ? [{ name: "Others", value: otherCount, isTarget: false }]
      : []),
  ];

  if (chartData.length === 0) {
    return (
      <Card className="border-white/10 bg-slate-900/50 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl text-white flex items-center gap-2">
            <svg
              className="w-5 h-5 text-fuchsia-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
              />
            </svg>
            Market Share
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 text-center py-12">
            No brand data available
          </p>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number; payload: { isTarget: boolean } }>;
  }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-slate-800 border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium">{data.name}</p>
          <p className="text-slate-400 text-sm">
            {data.value} mentions
          </p>
          {data.payload.isTarget && (
            <p className="text-violet-400 text-xs mt-1">Your Brand</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="border-white/10 bg-slate-900/50 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <svg
            className="w-5 h-5 text-fuchsia-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
            />
          </svg>
          Market Share of Mentions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.isTarget
                        ? "#8b5cf6"
                        : COLORS[index % COLORS.length]
                    }
                    stroke={entry.isTarget ? "#c4b5fd" : "transparent"}
                    strokeWidth={entry.isTarget ? 2 : 0}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-slate-400 text-sm">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
