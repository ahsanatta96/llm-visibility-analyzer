import OpenAI from "openai";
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

export async function analyzeWithOpenAI(
  prompts: GeneratedPrompt[],
  brandName: string,
  domain: string
): Promise<LLMResult> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey.includes("placeholder")) {
    throw new Error(
      "OpenAI API key not configured. Please set OPENAI_API_KEY in .env.local"
    );
  }

  const openai = new OpenAI({ apiKey });

  const promptResults: PromptResult[] = [];
  const allBrands: string[] = [];
  const allCitations: string[] = [];
  let mentionedCount = 0;

  for (const { stage, prompt } of prompts) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const rawResponse = response.choices[0]?.message?.content || "";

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
      console.error(`OpenAI error for prompt "${prompt}":`, error);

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
    llm: "openai",
    visibilityScore,
    promptResults,
    brandMentions,
    citationDomains,
  };
}
