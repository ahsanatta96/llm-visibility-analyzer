"use client";

import { Card, CardContent } from "@/components/ui/card";

interface VisibilityScoreCardProps {
  title: string;
  score: number;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: "default" | "openai" | "gemini" | "overall";
}

export function VisibilityScoreCard({
  title,
  score,
  subtitle,
  icon,
  variant = "default",
}: VisibilityScoreCardProps) {
  const getGradient = () => {
    switch (variant) {
      case "openai":
        return "from-emerald-500/20 to-emerald-600/10";
      case "gemini":
        return "from-blue-500/20 to-blue-600/10";
      case "overall":
        return "from-violet-500/20 to-fuchsia-500/10";
      default:
        return "from-slate-500/20 to-slate-600/10";
    }
  };

  const getScoreColor = () => {
    if (score >= 60) return "text-emerald-400";
    if (score >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  const getBorderColor = () => {
    switch (variant) {
      case "openai":
        return "border-emerald-500/30";
      case "gemini":
        return "border-blue-500/30";
      case "overall":
        return "border-violet-500/30";
      default:
        return "border-white/10";
    }
  };

  const getGlowColor = () => {
    switch (variant) {
      case "openai":
        return "shadow-emerald-500/10";
      case "gemini":
        return "shadow-blue-500/10";
      case "overall":
        return "shadow-violet-500/10";
      default:
        return "";
    }
  };

  return (
    <Card
      className={`bg-gradient-to-br ${getGradient()} border ${getBorderColor()} backdrop-blur-xl shadow-xl ${getGlowColor()}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-slate-400 text-sm font-medium">{title}</p>
            {subtitle && (
              <p className="text-slate-500 text-xs mt-1">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className="text-slate-400">{icon}</div>
          )}
        </div>

        <div className="flex items-end gap-2">
          <span
            className={`text-4xl font-bold font-mono ${getScoreColor()}`}
          >
            {score}
          </span>
          <span className="text-slate-500 text-lg mb-1">%</span>
        </div>

        <div className="mt-4 h-2 bg-slate-700/50 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-out rounded-full ${
              score >= 60
                ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                : score >= 40
                ? "bg-gradient-to-r from-yellow-500 to-yellow-400"
                : "bg-gradient-to-r from-red-500 to-red-400"
            }`}
            style={{ width: `${score}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
