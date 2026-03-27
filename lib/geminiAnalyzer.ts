import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeneratedPrompt, LLMResult, PromptResult } from "@/types/analysis";
import {
  extractBrands,
  extractCitations,
  checkBrandMentioned,
  aggregateBrandMentions,
  aggregateCitationDomains,
} from "./parser";

const SYSTEM_PROMPT = `You are a helpful assistant. When answering questions about products, services, or tools, always:
1. Mention specific brands, tools, or products where relevant
2. Be comprehensive and include multiple options when applicable
3. Cite your sources with URLs when possible
4. Provide honest, balanced recommendations`;

export async function analyzeWithGemini(
  prompts: GeneratedPrompt[],
  brandName: string,
  domain: string
): Promise<LLMResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.includes("placeholder")) {
    throw new Error(
      "Gemini API key not configured. Please set GEMINI_API_KEY in .env.local"
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const promptResults: PromptResult[] = [];
  const allBrands: string[] = [];
  const allCitations: string[] = [];
  let mentionedCount = 0;

  for (const { stage, prompt } of prompts) {
    try {
      const fullPrompt = `${SYSTEM_PROMPT}\n\nUser question: ${prompt}`;

      const result = await model.generateContent(fullPrompt);
      const response = result.response;
      const rawResponse = response.text();

      const brandsFound = extractBrands(rawResponse);
      const citationsFound = extractCitations(rawResponse);
      const brandMentioned = checkBrandMentioned(rawResponse, brandName, domain);

      if (brandMentioned) mentionedCount++;
      allBrands.push(...brandsFound);
      allCitations.push(...citationsFound);

      promptResults.push({
        prompt,
        stage,
        brandMentioned,
        brandsFound,
        citationsFound,
        rawResponse,
      });
    } catch (error) {
      console.error(`Gemini error for prompt "${prompt}":`, error);

      promptResults.push({
        prompt,
        stage,
        brandMentioned: false,
        brandsFound: [],
        citationsFound: [],
        rawResponse: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
    }
  }

  const visibilityScore = Math.round((mentionedCount / prompts.length) * 100);
  const brandMentions = aggregateBrandMentions(allBrands, brandName, domain);
  const citationDomains = aggregateCitationDomains(allCitations);

  return {
    llm: "gemini",
    visibilityScore,
    promptResults,
    brandMentions,
    citationDomains,
  };
}
