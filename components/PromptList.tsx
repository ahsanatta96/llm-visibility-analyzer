"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PromptResult, PromptStage } from "@/types/analysis";

interface PromptListProps {
  openaiResults: PromptResult[];
  geminiResults: PromptResult[];
}

const STAGE_LABELS: Record<PromptStage, { label: string; color: string }> = {
  awareness: { label: "Awareness", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  consideration: { label: "Consideration", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  decision: { label: "Decision", color: "bg-green-500/20 text-green-400 border-green-500/30" },
  problem: { label: "Problem", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  solution: { label: "Solution", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
};

export function PromptList({ openaiResults, geminiResults }: PromptListProps) {
  const combinedResults = openaiResults.map((openai, index) => ({
    prompt: openai.prompt,
    stage: openai.stage,
    openaiMentioned: openai.brandMentioned,
    geminiMentioned: geminiResults[index]?.brandMentioned ?? false,
  }));

  return (
    <Card className="border-white/10 bg-slate-900/50 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <svg
            className="w-5 h-5 text-cyan-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Per-Prompt Results
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-slate-400">Prompt</TableHead>
                <TableHead className="text-slate-400 w-32">Stage</TableHead>
                <TableHead className="text-slate-400 text-center w-32">
                  ChatGPT
                </TableHead>
                <TableHead className="text-slate-400 text-center w-32">
                  Gemini
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {combinedResults.map((result, index) => (
                <TableRow
                  key={index}
                  className="border-white/5 hover:bg-white/5"
                >
                  <TableCell className="text-slate-300 font-medium max-w-md align-top">
                    <p className="whitespace-normal break-words leading-relaxed">
                      {result.prompt}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={STAGE_LABELS[result.stage].color}
                    >
                      {STAGE_LABELS[result.stage].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {result.openaiMentioned ? (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/20">
                        <svg
                          className="w-5 h-5 text-emerald-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-500/20">
                        <svg
                          className="w-5 h-5 text-red-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {result.geminiMentioned ? (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/20">
                        <svg
                          className="w-5 h-5 text-emerald-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-500/20">
                        <svg
                          className="w-5 h-5 text-red-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
