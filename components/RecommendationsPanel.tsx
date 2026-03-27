"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Recommendation } from "@/types/analysis";

interface RecommendationsPanelProps {
  recommendations: Recommendation[];
}

const TYPE_CONFIG: Record<
  Recommendation["type"],
  { icon: string; color: string; bgColor: string }
> = {
  reddit: {
    icon: "💬",
    color: "text-orange-400",
    bgColor: "bg-orange-500/10 border-orange-500/20",
  },
  wikipedia: {
    icon: "📚",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10 border-blue-500/20",
  },
  medium: {
    icon: "✍️",
    color: "text-green-400",
    bgColor: "bg-green-500/10 border-green-500/20",
  },
  blog: {
    icon: "📝",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10 border-purple-500/20",
  },
  backlinks: {
    icon: "🔗",
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10 border-cyan-500/20",
  },
  seo: {
    icon: "🎯",
    color: "text-pink-400",
    bgColor: "bg-pink-500/10 border-pink-500/20",
  },
};

export function RecommendationsPanel({
  recommendations,
}: RecommendationsPanelProps) {
  return (
    <Card className="border-white/10 bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <svg
            className="w-5 h-5 text-yellow-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
            />
          </svg>
          Actionable Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <p className="text-slate-500 text-center py-8">
            No recommendations available
          </p>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec, index) => {
              const config = TYPE_CONFIG[rec.type];
              return (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${config.bgColor} transition-all duration-300 hover:scale-[1.01]`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{config.icon}</span>
                    <div className="flex-1">
                      <h4 className={`font-semibold ${config.color}`}>
                        {rec.action}
                      </h4>
                      <p className="text-slate-400 text-sm mt-1">
                        {rec.reason}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20">
          <p className="text-slate-300 text-sm">
            <span className="font-semibold text-violet-400">Pro tip:</span>{" "}
            Focus on creating authoritative, helpful content that naturally
            answers questions in your industry. LLMs prioritize sources that
            provide comprehensive, factual information.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
