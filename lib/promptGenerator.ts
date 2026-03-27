import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeneratedPrompt } from "@/types/analysis";

type PromptGeneratorProvider = "openai" | "gemini";

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && !value.includes("placeholder"));
}

function normalizePrompts(prompts: unknown): GeneratedPrompt[] {
  if (!Array.isArray(prompts) || prompts.length !== 5) {
    throw new Error("Invalid prompt format from model");
  }

  return prompts.map((p) => {
    const promptObj = p as { stage: string; prompt: string };
    return {
      stage: promptObj.stage as GeneratedPrompt["stage"],
      prompt: promptObj.prompt,
    };
  });
}

function parseJsonSafely(raw: string): unknown {
  const trimmed = raw.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    // continue to fallback parsing
  }

  // Remove markdown code fences like ```json ... ```
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch?.[1]) {
    return JSON.parse(fenceMatch[1].trim());
  }

  // Fallback: extract the first JSON object block
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
  }

  throw new Error("Model response is not valid JSON");
}

function extractPromptsPayload(parsed: unknown): unknown {
  if (parsed && typeof parsed === "object" && "prompts" in parsed) {
    return (parsed as { prompts: unknown }).prompts;
  }
  return parsed;
}

const SYSTEM_PROMPT = `You are an expert in consumer behavior and search intent. Your task is to generate realistic search prompts that potential customers might type into AI assistants like ChatGPT or Google Gemini when looking for products or services.

Generate exactly 5 prompts covering different stages of the buying journey:
1. Awareness - broad problem discovery (user is just becoming aware of a need)
2. Consideration - comparing options (user is researching and comparing solutions)
3. Decision - ready to choose (user wants the best recommendation)
4. Problem - describing a pain point (user has a specific problem to solve)
5. Solution - asking for a specific feature/tool type (user knows what they need)`;

function buildUserPrompt(summary: string, brandName: string): string {
  return `IMPORTANT:
- Do NOT mention the brand name "${brandName}" in any prompt
- Make prompts natural, like how real people ask questions
- Each prompt should be relevant to the website/business described
- Focus on the industry and use cases, not the specific brand

Based on this website summary, generate 5 buying journey prompts:

${summary}

Respond with a JSON object in this exact format:
{
  "prompts": [
    { "stage": "awareness", "prompt": "..." },
    { "stage": "consideration", "prompt": "..." },
    { "stage": "decision", "prompt": "..." },
    { "stage": "problem", "prompt": "..." },
    { "stage": "solution", "prompt": "..." }
  ]
}`;
}

export async function generatePrompts(
  summary: string,
  brandName: string
): Promise<{ prompts: GeneratedPrompt[]; provider: PromptGeneratorProvider }> {
  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!isConfigured(openaiKey) && !isConfigured(geminiKey)) {
    throw new Error(
      "API key not configured. Add OPENAI_API_KEY and/or GEMINI_API_KEY in .env.local"
    );
  }

  const userPrompt = buildUserPrompt(summary, brandName);

  if (isConfigured(openaiKey)) {
    const openai = new OpenAI({ apiKey: openaiKey });

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    const parsed = parseJsonSafely(content);
    const prompts = normalizePrompts(extractPromptsPayload(parsed));
    return { prompts, provider: "openai" };
  }

  if (!isConfigured(geminiKey)) {
    throw new Error("Gemini API key not configured");
  }

  const genAI = new GoogleGenerativeAI(geminiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const result = await model.generateContent(
    `${SYSTEM_PROMPT}\n\n${userPrompt}\n\nReturn only valid JSON.`
  );
  const rawText = result.response.text();
  const parsed = parseJsonSafely(rawText);
  const prompts = normalizePrompts(extractPromptsPayload(parsed));

  return { prompts, provider: "gemini" };
}
