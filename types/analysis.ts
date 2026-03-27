export type PromptStage = "awareness" | "consideration" | "decision" | "problem" | "solution";

export interface GeneratedPrompt {
  stage: PromptStage;
  prompt: string;
}

export interface PromptResult {
  prompt: string;
  stage: PromptStage;
  brandMentioned: boolean;
  brandsFound: string[];
  citationsFound: string[];
  rawResponse: string;
}

export interface BrandMention {
  brand: string;
  count: number;
  percentage: number;
  isTarget: boolean;
}

export interface CitationDomain {
  domain: string;
  count: number;
  percentage: number;
}

export interface LLMResult {
  llm: "openai" | "gemini";
  visibilityScore: number;
  promptResults: PromptResult[];
  brandMentions: BrandMention[];
  citationDomains: CitationDomain[];
}

export interface Recommendation {
  type: "reddit" | "wikipedia" | "medium" | "blog" | "backlinks" | "seo";
  action: string;
  reason: string;
}

export interface AnalysisResult {
  brandName: string;
  domain: string;
  url: string;
  overallScore: number;
  openai: LLMResult;
  gemini: LLMResult;
  llmsUsed: ("openai" | "gemini")[];
  llmsSkipped: ("openai" | "gemini")[];
  promptGeneratorUsed: "openai" | "gemini";
  analysisDurationMs?: number;
  totalDurationMs?: number;
  recommendations: Recommendation[];
  analyzedAt: string;
}

export interface ScrapeResult {
  summary: string;
  brandName: string;
  domain: string;
}

export interface AnalyzeInput {
  prompts: GeneratedPrompt[];
  brandName: string;
  domain: string;
}

export type AnalysisStep = 
  | "idle"
  | "scraping"
  | "generating-prompts"
  | "querying-openai"
  | "querying-gemini"
  | "building-report"
  | "complete"
  | "error";

export interface AnalysisProgress {
  step: AnalysisStep;
  message: string;
}
