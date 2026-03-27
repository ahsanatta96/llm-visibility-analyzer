"use client";

import { AnalysisResult } from "@/types/analysis";
import { VisibilityScoreCard } from "./VisibilityScoreCard";
import { PromptList } from "./PromptList";
import { BrandMentionsTable } from "./BrandMentionsTable";
import { CitationSourcesTable } from "./CitationSourcesTable";
import { MarketShareChart } from "./MarketShareChart";
import { LLMComparisonChart } from "./LLMComparisonChart";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { Badge } from "@/components/ui/badge";

interface ResultsDashboardProps {
  result: AnalysisResult;
}

export function ResultsDashboard({ result }: ResultsDashboardProps) {
  const totalSeconds = result.totalDurationMs
    ? (result.totalDurationMs / 1000).toFixed(1)
    : null;
  const analysisSeconds = result.analysisDurationMs
    ? (result.analysisDurationMs / 1000).toFixed(1)
    : null;

  const allBrandMentions = [
    ...result.openai.brandMentions,
    ...result.gemini.brandMentions,
  ];

  const uniqueBrands = Array.from(
    new Map(
      allBrandMentions.map((m) => [m.brand.toLowerCase(), m])
    ).values()
  );

  const mergedMentions = uniqueBrands.map((brand) => {
    const openaiMention = result.openai.brandMentions.find(
      (m) => m.brand.toLowerCase() === brand.brand.toLowerCase()
    );
    const geminiMention = result.gemini.brandMentions.find(
      (m) => m.brand.toLowerCase() === brand.brand.toLowerCase()
    );

    const totalCount =
      (openaiMention?.count || 0) + (geminiMention?.count || 0);

    return {
      ...brand,
      count: totalCount,
      percentage: 0,
    };
  });

  const totalMentionCount = mergedMentions.reduce((sum, m) => sum + m.count, 0);
  const mentionsWithPercentage = mergedMentions.map((m) => ({
    ...m,
    percentage:
      totalMentionCount > 0
        ? Math.round((m.count / totalMentionCount) * 100)
        : 0,
  }));

  const allCitations = [
    ...result.openai.citationDomains,
    ...result.gemini.citationDomains,
  ];

  const uniqueDomains = Array.from(
    new Map(allCitations.map((c) => [c.domain, c])).values()
  );

  const mergedCitations = uniqueDomains.map((citation) => {
    const openaiCitation = result.openai.citationDomains.find(
      (c) => c.domain === citation.domain
    );
    const geminiCitation = result.gemini.citationDomains.find(
      (c) => c.domain === citation.domain
    );

    const totalCount =
      (openaiCitation?.count || 0) + (geminiCitation?.count || 0);

    return {
      ...citation,
      count: totalCount,
      percentage: 0,
    };
  });

  const totalCitationCount = mergedCitations.reduce(
    (sum, c) => sum + c.count,
    0
  );
  const citationsWithPercentage = mergedCitations.map((c) => ({
    ...c,
    percentage:
      totalCitationCount > 0
        ? Math.round((c.count / totalCitationCount) * 100)
        : 0,
  }));

  return (
    <div className="space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            Analysis Results
          </h2>
          <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30">
            {result.brandName}
          </Badge>
        </div>
        <p className="text-slate-400">
          {result.domain} • Analyzed at{" "}
          {new Date(result.analyzedAt).toLocaleString()}
        </p>
        <p className="text-slate-300 mt-2 text-sm">
          Using:{" "}
          <span className="text-cyan-400 font-medium">
            {result.llmsUsed.join(", ") || "none"}
          </span>
          {result.llmsSkipped.length > 0 ? (
            <>
              {" "}• Skipped:{" "}
              <span className="text-amber-400 font-medium">
                {result.llmsSkipped.join(", ")}
              </span>
            </>
          ) : null}
          {" "}• Prompt generation:{" "}
          <span className="text-violet-400 font-medium">
            {result.promptGeneratorUsed}
          </span>
        </p>
        {(totalSeconds || analysisSeconds) && (
          <p className="text-slate-300 mt-2 text-sm">
            Time taken:{" "}
            {totalSeconds ? (
              <span className="text-emerald-400 font-medium">
                {totalSeconds}s total
              </span>
            ) : null}
            {analysisSeconds ? (
              <>
                {" "}
                •{" "}
                <span className="text-cyan-400 font-medium">
                  {analysisSeconds}s LLM analysis
                </span>
              </>
            ) : null}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <VisibilityScoreCard
          title="Overall Visibility"
          score={result.overallScore}
          subtitle="Average across all LLMs"
          variant="overall"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          }
        />
        <VisibilityScoreCard
          title="ChatGPT Visibility"
          score={result.openai.visibilityScore}
          subtitle="OpenAI GPT-4o-mini"
          variant="openai"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          }
        />
        <VisibilityScoreCard
          title="Gemini Visibility"
          score={result.gemini.visibilityScore}
          subtitle="Google Gemini 2.5 Flash"
          variant="gemini"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          }
        />
        <VisibilityScoreCard
          title="Prompts Analyzed"
          score={5}
          subtitle="Buying journey stages"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LLMComparisonChart
          openaiScore={result.openai.visibilityScore}
          geminiScore={result.gemini.visibilityScore}
        />
        <MarketShareChart mentions={mentionsWithPercentage} />
      </div>

      <PromptList
        openaiResults={result.openai.promptResults}
        geminiResults={result.gemini.promptResults}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BrandMentionsTable
          mentions={mentionsWithPercentage}
          targetBrand={result.brandName}
        />
        <CitationSourcesTable citations={citationsWithPercentage} />
      </div>

      <RecommendationsPanel recommendations={result.recommendations} />
    </div>
  );
}
