import { NextRequest, NextResponse } from "next/server";
import { analyzeWithOpenAI } from "@/lib/openaiAnalyzer";
import { analyzeWithGemini } from "@/lib/geminiAnalyzer";
import { generateRecommendations } from "@/lib/recommendations";
import { AnalysisResult, GeneratedPrompt, LLMResult } from "@/types/analysis";

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && !value.includes("placeholder"));
}

function buildSkippedResult(
  llm: "openai" | "gemini",
  prompts: GeneratedPrompt[]
): LLMResult {
  return {
    llm,
    visibilityScore: 0,
    promptResults: prompts.map(({ prompt, stage }) => ({
      prompt,
      stage,
      brandMentioned: false,
      brandsFound: [],
      citationsFound: [],
      rawResponse: `Skipped: ${llm} API key not configured.`,
    })),
    brandMentions: [],
    citationDomains: [],
  };
}

export async function POST(request: NextRequest) {
  try {
    const analysisStart = Date.now();
    const body = await request.json();
    const { prompts, brandName, domain, url, promptProvider } = body;

    if (!prompts || !Array.isArray(prompts) || prompts.length === 0) {
      return NextResponse.json(
        { error: "Prompts array is required" },
        { status: 400 }
      );
    }

    if (!brandName || typeof brandName !== "string") {
      return NextResponse.json(
        { error: "Brand name is required" },
        { status: 400 }
      );
    }

    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { error: "Domain is required" },
        { status: 400 }
      );
    }

    const typedPrompts: GeneratedPrompt[] = prompts;

    const openaiConfigured = isConfigured(process.env.OPENAI_API_KEY);
    const geminiConfigured = isConfigured(process.env.GEMINI_API_KEY);

    if (!openaiConfigured && !geminiConfigured) {
      return NextResponse.json(
        {
          error:
            "API key not configured. Add OPENAI_API_KEY and/or GEMINI_API_KEY in .env.local",
        },
        { status: 500 }
      );
    }

    const [openaiResult, geminiResult] = await Promise.all([
      openaiConfigured
        ? analyzeWithOpenAI(typedPrompts, brandName, domain)
        : Promise.resolve(buildSkippedResult("openai", typedPrompts)),
      geminiConfigured
        ? analyzeWithGemini(typedPrompts, brandName, domain)
        : Promise.resolve(buildSkippedResult("gemini", typedPrompts)),
    ]);

    const llmsUsed: ("openai" | "gemini")[] = [];
    const llmsSkipped: ("openai" | "gemini")[] = [];
    if (openaiConfigured) llmsUsed.push("openai");
    else llmsSkipped.push("openai");
    if (geminiConfigured) llmsUsed.push("gemini");
    else llmsSkipped.push("gemini");

    const scoreTotal = llmsUsed.reduce((acc, llm) => {
      return acc + (llm === "openai" ? openaiResult.visibilityScore : geminiResult.visibilityScore);
    }, 0);
    const overallScore = Math.round(scoreTotal / llmsUsed.length);

    const allCitations = [
      ...openaiResult.citationDomains,
      ...geminiResult.citationDomains,
    ];

    const brandMentionedAnywhere =
      openaiResult.promptResults.some((r) => r.brandMentioned) ||
      geminiResult.promptResults.some((r) => r.brandMentioned);

    const recommendations = generateRecommendations(
      allCitations,
      overallScore,
      brandMentionedAnywhere,
      typedPrompts
    );

    const result: AnalysisResult = {
      brandName,
      domain,
      url: url || "",
      overallScore,
      openai: openaiResult,
      gemini: geminiResult,
      llmsUsed,
      llmsSkipped,
      promptGeneratorUsed: promptProvider === "gemini" ? "gemini" : "openai",
      analysisDurationMs: Date.now() - analysisStart,
      recommendations,
      analyzedAt: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analysis error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to analyze";

    if (message.includes("API key not configured")) {
      return NextResponse.json({ error: message }, { status: 500 });
    }

    if (message.includes("rate limit") || message.includes("quota")) {
      return NextResponse.json(
        { error: "API rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
