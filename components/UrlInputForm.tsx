"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AnalysisProgress as ProgressType } from "@/types/analysis";

interface UrlInputFormProps {
  onSubmit: (url: string) => void;
  progress: ProgressType | null;
  isLoading: boolean;
}

const STEP_LABELS: Record<string, { label: string; step: number }> = {
  idle: { label: "Ready", step: 0 },
  scraping: { label: "Reading website...", step: 1 },
  "generating-prompts": { label: "Generating prompts...", step: 2 },
  "querying-openai": { label: "Querying ChatGPT...", step: 3 },
  "querying-gemini": { label: "Querying Gemini...", step: 4 },
  "building-report": { label: "Building your report...", step: 5 },
  complete: { label: "Complete!", step: 6 },
  error: { label: "Error", step: 0 },
};

export function UrlInputForm({
  onSubmit,
  progress,
  isLoading,
}: UrlInputFormProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const validateUrl = (input: string): boolean => {
    if (!input.trim()) {
      setError("Please enter a URL");
      return false;
    }

    const urlPattern =
      /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;
    if (!urlPattern.test(input.trim())) {
      setError("Please enter a valid URL");
      return false;
    }

    setError("");
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateUrl(url)) {
      onSubmit(url);
    }
  };

  const currentStep = progress ? STEP_LABELS[progress.step] : STEP_LABELS.idle;
  const totalSteps = 5;
  const progressPercent = progress
    ? (currentStep.step / totalSteps) * 100
    : 0;

  return (
    <Card className="border-white/10 bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl">
      <CardContent className="p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent mb-3">
            LLM Visibility Analyzer
          </h1>
          <p className="text-slate-400 text-lg">
            Discover how visible your brand is in AI responses from ChatGPT and
            Gemini
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Enter your website URL (e.g., example.com)"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError("");
                }}
                disabled={isLoading}
                className="h-12 bg-slate-800/50 border-white/10 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20"
              />
              {error && (
                <p className="text-red-400 text-sm mt-2">{error}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 px-8 bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-600 hover:to-violet-600 text-white font-semibold shadow-lg shadow-cyan-500/25 transition-all duration-300"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Analyzing...
                </span>
              ) : (
                "Analyze"
              )}
            </Button>
          </div>
        </form>

        {isLoading && progress && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-cyan-400 font-medium">
                {currentStep.label}
              </span>
              <span className="text-slate-500 font-mono">
                {Math.round(progressPercent)}%
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Step {currentStep.step} of {totalSteps}
              </span>
              <span>Progress</span>
            </div>

            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((step) => (
                <div
                  key={step}
                  className={`h-1 rounded-full transition-colors duration-300 ${
                    step <= currentStep.step
                      ? "bg-gradient-to-r from-cyan-500 to-violet-500"
                      : "bg-slate-700"
                  }`}
                />
              ))}
            </div>

            <div className="flex justify-between text-xs text-slate-500">
              <span>Scrape</span>
              <span>Prompts</span>
              <span>ChatGPT</span>
              <span>Gemini</span>
              <span>Report</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
