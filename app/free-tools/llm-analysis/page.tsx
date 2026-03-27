"use client";

import { useState, useCallback } from "react";
import { UrlInputForm } from "@/components/UrlInputForm";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import {
  AnalysisResult,
  AnalysisProgress,
  ScrapeResult,
  GeneratedPrompt,
} from "@/types/analysis";

export default function LLMAnalysisPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = useCallback(async (url: string) => {
    const startTime = Date.now();
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      setProgress({ step: "scraping", message: "Reading website..." });

      const scrapeResponse = await fetch("/api/llm-analysis/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!scrapeResponse.ok) {
        const errorData = await scrapeResponse.json();
        throw new Error(errorData.error || "Failed to scrape website");
      }

      const scrapeResult: ScrapeResult = await scrapeResponse.json();

      setProgress({
        step: "generating-prompts",
        message: "Generating prompts...",
      });

      const promptsResponse = await fetch(
        "/api/llm-analysis/generate-prompts",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            summary: scrapeResult.summary,
            brandName: scrapeResult.brandName,
          }),
        }
      );

      if (!promptsResponse.ok) {
        const errorData = await promptsResponse.json();
        throw new Error(errorData.error || "Failed to generate prompts");
      }

      const promptsResult: {
        prompts: GeneratedPrompt[];
        provider: "openai" | "gemini";
      } =
        await promptsResponse.json();

      setProgress({ step: "querying-openai", message: "Querying ChatGPT..." });

      await new Promise((resolve) => setTimeout(resolve, 500));

      setProgress({ step: "querying-gemini", message: "Querying Gemini..." });

      const analyzeResponse = await fetch("/api/llm-analysis/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompts: promptsResult.prompts,
          brandName: scrapeResult.brandName,
          domain: scrapeResult.domain,
          url,
          promptProvider: promptsResult.provider,
        }),
      });

      if (!analyzeResponse.ok) {
        const errorData = await analyzeResponse.json();
        throw new Error(errorData.error || "Failed to analyze");
      }

      setProgress({
        step: "building-report",
        message: "Building your report...",
      });

      const analysisResult: AnalysisResult = await analyzeResponse.json();
      const totalDurationMs = Date.now() - startTime;

      await new Promise((resolve) => setTimeout(resolve, 500));

      setProgress({ step: "complete", message: "Complete!" });
      setResult({ ...analysisResult, totalDurationMs });
    } catch (err) {
      console.error("Analysis error:", err);
      setProgress({ step: "error", message: "Error" });
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <main className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 via-transparent to-cyan-900/20 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12">
          <UrlInputForm
            onSubmit={runAnalysis}
            progress={progress}
            isLoading={isLoading}
          />
        </div>

        {error && (
          <div className="mb-8 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
            <div className="flex items-start gap-3">
              <svg
                className="w-5 h-5 mt-0.5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <p className="font-medium">Analysis Failed</p>
                <p className="text-sm mt-1 text-red-400/80">{error}</p>
              </div>
            </div>
          </div>
        )}

        {result && <ResultsDashboard result={result} />}

        {!result && !isLoading && !error && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10 mb-6">
              <svg
                className="w-10 h-10 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-white mb-2">
              Enter a URL to get started
            </h3>
            <p className="text-slate-400 max-w-md mx-auto">
              We&apos;ll analyze how visible your brand is in AI-powered search
              results from ChatGPT and Google Gemini.
            </p>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <div className="p-6 rounded-lg bg-slate-800/30 border border-white/5">
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-cyan-400 font-bold">1</span>
                </div>
                <h4 className="text-white font-medium mb-2">Scrape & Analyze</h4>
                <p className="text-slate-500 text-sm">
                  We read your website to understand your brand and offerings
                </p>
              </div>
              <div className="p-6 rounded-lg bg-slate-800/30 border border-white/5">
                <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-violet-400 font-bold">2</span>
                </div>
                <h4 className="text-white font-medium mb-2">Query LLMs</h4>
                <p className="text-slate-500 text-sm">
                  We ask ChatGPT and Gemini buyer-journey questions
                </p>
              </div>
              <div className="p-6 rounded-lg bg-slate-800/30 border border-white/5">
                <div className="w-10 h-10 rounded-full bg-fuchsia-500/20 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-fuchsia-400 font-bold">3</span>
                </div>
                <h4 className="text-white font-medium mb-2">Get Insights</h4>
                <p className="text-slate-500 text-sm">
                  See your visibility score and actionable recommendations
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
