import { BrandMention, CitationDomain } from "@/types/analysis";

const COMMON_WORDS = new Set([
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  "here", "however", "while", "including", "such", "based", "using", "best", "top",
  "may", "should", "through", "between", "where", "before", "those", "being", "many",
  "more", "has", "been", "are", "was", "were", "is", "am", "yes", "no",
  "ai", "llm", "api", "url", "http", "https", "www", "com", "org", "net",
]);

const KNOWN_BRANDS = new Set([
  "google", "microsoft", "amazon", "apple", "meta", "facebook", "twitter", "x",
  "linkedin", "slack", "notion", "asana", "trello", "monday", "jira", "confluence",
  "salesforce", "hubspot", "zendesk", "intercom", "mailchimp", "sendgrid",
  "stripe", "paypal", "square", "shopify", "woocommerce", "bigcommerce",
  "wordpress", "squarespace", "wix", "webflow", "framer", "figma", "sketch",
  "adobe", "canva", "photoshop", "illustrator", "indesign", "premiere",
  "zoom", "teams", "meet", "webex", "discord", "telegram", "whatsapp",
  "dropbox", "box", "onedrive", "icloud", "github", "gitlab", "bitbucket",
  "aws", "azure", "gcp", "vercel", "netlify", "heroku", "digitalocean",
  "openai", "anthropic", "claude", "chatgpt", "gpt", "gemini", "bard", "copilot",
  "nvidia", "intel", "amd", "oracle", "ibm", "sap", "workday", "servicenow",
  "datadog", "splunk", "newrelic", "pagerduty", "twilio", "segment", "amplitude",
  "mixpanel", "hotjar", "fullstory", "heap", "posthog", "plausible", "fathom",
]);

export function extractBrands(text: string): string[] {
  const brands = new Set<string>();

  const capitalizedPattern = /\b[A-Z][a-zA-Z0-9]*(?:\s+[A-Z][a-zA-Z0-9]*)*\b/g;
  const matches = text.match(capitalizedPattern) || [];

  for (const match of matches) {
    const cleaned = match.trim();
    const lower = cleaned.toLowerCase();

    if (cleaned.length < 2 || cleaned.length > 50) continue;
    if (COMMON_WORDS.has(lower)) continue;

    if (KNOWN_BRANDS.has(lower)) {
      brands.add(cleaned);
      continue;
    }

    if (cleaned.length >= 3 && /^[A-Z]/.test(cleaned)) {
      const words = cleaned.split(/\s+/);
      if (words.length <= 4) {
        brands.add(cleaned);
      }
    }
  }

  const camelCasePattern = /\b[a-z]+[A-Z][a-zA-Z0-9]*\b/g;
  const camelMatches = text.match(camelCasePattern) || [];
  for (const match of camelMatches) {
    if (match.length >= 3 && match.length <= 30) {
      brands.add(match);
    }
  }

  return Array.from(brands);
}

/**
 * Extract URLs/citations from LLM response text.
 * Note: Not all LLM models provide grounded citations. This uses regex to
 * extract any URLs mentioned in the raw text as a fallback.
 */
export function extractCitations(text: string): string[] {
  const urlPattern = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi;
  const matches = text.match(urlPattern) || [];

  const cleanedUrls = matches.map((url) => {
    return url.replace(/[.,;:!?)]+$/, "");
  });

  return Array.from(new Set(cleanedUrls));
}

export function extractDomainFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace("www.", "");
  } catch {
    const domainMatch = url.match(/(?:https?:\/\/)?(?:www\.)?([^\/\s]+)/i);
    return domainMatch ? domainMatch[1] : url;
  }
}

export function checkBrandMentioned(
  text: string,
  brandName: string,
  domain: string
): boolean {
  const lowerText = text.toLowerCase();
  const lowerBrand = brandName.toLowerCase();
  const lowerDomain = domain.toLowerCase();

  if (lowerText.includes(lowerBrand)) return true;

  if (lowerText.includes(lowerDomain)) return true;

  const brandParts = lowerBrand.split(/\s+/);
  if (brandParts.length > 1) {
    const allPartsPresent = brandParts.every((part) => lowerText.includes(part));
    if (allPartsPresent) return true;
  }

  return false;
}

export function aggregateBrandMentions(
  allBrands: string[],
  targetBrand: string,
  targetDomain: string
): BrandMention[] {
  const counts = new Map<string, number>();

  for (const brand of allBrands) {
    const normalized = brand.toLowerCase();
    counts.set(normalized, (counts.get(normalized) || 0) + 1);
  }

  const total = allBrands.length || 1;
  const lowerTarget = targetBrand.toLowerCase();
  const lowerDomain = targetDomain.toLowerCase().split(".")[0];

  const mentions: BrandMention[] = [];

  for (const [brand, count] of counts.entries()) {
    const isTarget =
      brand === lowerTarget ||
      brand.includes(lowerTarget) ||
      lowerTarget.includes(brand) ||
      brand === lowerDomain;

    const displayName = allBrands.find((b) => b.toLowerCase() === brand) || brand;

    mentions.push({
      brand: displayName,
      count,
      percentage: Math.round((count / total) * 100),
      isTarget,
    });
  }

  mentions.sort((a, b) => b.count - a.count);

  return mentions;
}

export function aggregateCitationDomains(urls: string[]): CitationDomain[] {
  const counts = new Map<string, number>();

  for (const url of urls) {
    const domain = extractDomainFromUrl(url);
    counts.set(domain, (counts.get(domain) || 0) + 1);
  }

  const total = urls.length || 1;
  const domains: CitationDomain[] = [];

  for (const [domain, count] of counts.entries()) {
    domains.push({
      domain,
      count,
      percentage: Math.round((count / total) * 100),
    });
  }

  domains.sort((a, b) => b.count - a.count);

  return domains;
}
