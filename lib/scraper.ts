import * as cheerio from "cheerio";
import { ScrapeResult } from "@/types/analysis";

export async function scrapeWebsite(url: string): Promise<ScrapeResult> {
  const response = await fetchWithFallbacks(url);

  const html = await response.text();
  const $ = cheerio.load(html);

  $("script, style, noscript, iframe, nav, footer, header").remove();

  const title = $("title").text().trim();
  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() || "";
  const ogTitle = $('meta[property="og:title"]').attr("content")?.trim() || "";
  const ogDescription =
    $('meta[property="og:description"]').attr("content")?.trim() || "";

  const headings: string[] = [];
  $("h1, h2, h3").each((_, el) => {
    const text = $(el).text().trim();
    if (text && text.length > 2 && text.length < 200) {
      headings.push(text);
    }
  });

  let bodyText = "";
  $("p, li, span, div").each((_, el) => {
    const text = $(el)
      .clone()
      .children()
      .remove()
      .end()
      .text()
      .trim();
    if (text && text.length > 20) {
      bodyText += text + " ";
    }
  });
  bodyText = bodyText.slice(0, 2000);

  const domain = new URL(url).hostname.replace("www.", "");
  const brandName = extractBrandName(title, ogTitle, domain);

  const summary = buildSummary({
    title,
    metaDescription,
    ogDescription,
    headings: headings.slice(0, 10),
    bodyText,
    domain,
  });

  return {
    summary,
    brandName,
    domain,
  };
}

async function fetchWithFallbacks(url: string): Promise<Response> {
  const candidates = buildCandidateUrls(url);
  const errors: string[] = [];

  for (const candidate of candidates) {
    try {
      const response = await fetchWithTimeout(candidate, 10000);
      if (!response.ok) {
        errors.push(`${candidate} -> ${response.status} ${response.statusText}`);
        continue;
      }
      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown fetch error";
      errors.push(`${candidate} -> ${message}`);
    }
  }

  throw new Error(`Failed to fetch website after retries. ${errors.join(" | ")}`);
}

function buildCandidateUrls(inputUrl: string): string[] {
  const parsed = new URL(inputUrl);
  const hostname = parsed.hostname;
  const pathAndQuery = `${parsed.pathname}${parsed.search}`;

  const alternateProtocol = parsed.protocol === "https:" ? "http:" : "https:";
  const hasWww = hostname.startsWith("www.");
  const withOrWithoutWww = hasWww ? hostname.replace(/^www\./, "") : `www.${hostname}`;

  return [
    `${parsed.protocol}//${hostname}${pathAndQuery}`,
    `${alternateProtocol}//${hostname}${pathAndQuery}`,
    `${parsed.protocol}//${withOrWithoutWww}${pathAndQuery}`,
    `${alternateProtocol}//${withOrWithoutWww}${pathAndQuery}`,
  ];
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
      signal: controller.signal,
      redirect: "follow",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timed out");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function extractBrandName(
  title: string,
  ogTitle: string,
  domain: string
): string {
  const titleParts = title.split(/[|\-–—:]/);
  if (titleParts.length > 1) {
    const possibleBrand = titleParts[titleParts.length - 1].trim();
    if (possibleBrand.length > 1 && possibleBrand.length < 50) {
      return possibleBrand;
    }
  }

  if (ogTitle && ogTitle.length < 50) {
    return ogTitle.split(/[|\-–—:]/)[0].trim();
  }

  const domainParts = domain.split(".");
  const baseDomain = domainParts[0];
  return baseDomain.charAt(0).toUpperCase() + baseDomain.slice(1);
}

function buildSummary(data: {
  title: string;
  metaDescription: string;
  ogDescription: string;
  headings: string[];
  bodyText: string;
  domain: string;
}): string {
  const parts: string[] = [];

  if (data.title) {
    parts.push(`Title: ${data.title}`);
  }

  const description = data.metaDescription || data.ogDescription;
  if (description) {
    parts.push(`Description: ${description}`);
  }

  if (data.headings.length > 0) {
    parts.push(`Key Sections: ${data.headings.join(", ")}`);
  }

  if (data.bodyText) {
    parts.push(`Content Preview: ${data.bodyText.slice(0, 1000)}`);
  }

  return parts.join("\n\n");
}

export function normalizeUrl(input: string): string {
  let url = input.trim();

  if (!url.match(/^https?:\/\//i)) {
    url = "https://" + url;
  }

  url = url.replace(/\/+$/, "");

  try {
    new URL(url);
  } catch {
    throw new Error("Invalid URL format");
  }

  return url;
}

export function isValidUrl(input: string): boolean {
  try {
    normalizeUrl(input);
    return true;
  } catch {
    return false;
  }
}
