import { NextRequest, NextResponse } from "next/server";
import { generatePrompts } from "@/lib/promptGenerator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { summary, brandName } = body;

    if (!summary || typeof summary !== "string") {
      return NextResponse.json(
        { error: "Website summary is required" },
        { status: 400 }
      );
    }

    if (!brandName || typeof brandName !== "string") {
      return NextResponse.json(
        { error: "Brand name is required" },
        { status: 400 }
      );
    }

    const { prompts, provider } = await generatePrompts(summary, brandName);

    return NextResponse.json({ prompts, provider });
  } catch (error) {
    console.error("Generate prompts error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to generate prompts";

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
