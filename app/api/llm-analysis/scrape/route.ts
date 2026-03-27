import { NextRequest, NextResponse } from "next/server";
import { scrapeWebsite, normalizeUrl } from "@/lib/scraper";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    const normalizedUrl = normalizeUrl(url);
    const result = await scrapeWebsite(normalizedUrl);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Scrape error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to scrape website";

    if (message.includes("Invalid URL")) {
      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (
      message.includes("Failed to fetch") ||
      message.includes("timed out") ||
      message.includes("ETIMEDOUT")
    ) {
      return NextResponse.json(
        {
          error:
            "Could not access the website in time. It may be blocking automated requests, temporarily unavailable, or requires a different region/network.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
