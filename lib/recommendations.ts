import { Recommendation, CitationDomain, GeneratedPrompt } from "@/types/analysis";

export function generateRecommendations(
  citationDomains: CitationDomain[],
  visibilityScore: number,
  brandMentioned: boolean,
  prompts: GeneratedPrompt[]
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const domains = citationDomains.map((c) => c.domain.toLowerCase());

  if (domains.some((d) => d.includes("reddit"))) {
    recommendations.push({
      type: "reddit",
      action: "Engage authentically in relevant Reddit communities",
      reason:
        "Reddit is being cited as a source. Participate in subreddits related to your industry by answering questions and sharing expertise (not promotional content).",
    });
  }

  if (domains.some((d) => d.includes("wikipedia"))) {
    recommendations.push({
      type: "wikipedia",
      action: "Contribute to relevant Wikipedia articles",
      reason:
        "Wikipedia is a trusted source for LLMs. If appropriate, create or improve Wikipedia articles about your industry, technology, or notable achievements.",
    });
  }

  if (domains.some((d) => d.includes("medium"))) {
    recommendations.push({
      type: "medium",
      action: "Publish thought leadership content on Medium",
      reason:
        "Medium articles are being cited. Publish in-depth articles about industry trends, tutorials, and case studies to establish authority.",
    });
  }

  if (
    domains.some(
      (d) =>
        d.includes("forbes") ||
        d.includes("techcrunch") ||
        d.includes("wired") ||
        d.includes("theverge")
    )
  ) {
    recommendations.push({
      type: "backlinks",
      action: "Pursue PR and media coverage",
      reason:
        "Major publications are being cited. Develop relationships with journalists and pursue press coverage for company news, product launches, and industry insights.",
    });
  }

  if (visibilityScore < 40 && !brandMentioned) {
    const promptExamples = prompts
      .slice(0, 3)
      .map((p) => `"${p.prompt}"`)
      .join(", ");

    recommendations.push({
      type: "seo",
      action: "Create SEO-optimized content targeting common queries",
      reason: `Your brand isn't appearing in LLM responses. Create comprehensive content targeting queries like ${promptExamples} to improve visibility.`,
    });

    recommendations.push({
      type: "blog",
      action: "Build topical authority through consistent publishing",
      reason:
        "Establish your brand as an authority by publishing regular, high-quality content about your industry. Focus on how-to guides, comparisons, and best practices.",
    });
  }

  if (citationDomains.length > 0) {
    const topDomains = citationDomains
      .slice(0, 3)
      .map((c) => c.domain)
      .filter((d) => !d.includes("wikipedia") && !d.includes("reddit"));

    if (topDomains.length > 0) {
      recommendations.push({
        type: "backlinks",
        action: `Build relationships with top-cited sources: ${topDomains.join(", ")}`,
        reason:
          "These domains are frequently cited by LLMs. Consider guest posting, partnerships, or getting featured on these platforms.",
      });
    }
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: "blog",
      action: "Increase online presence through content marketing",
      reason:
        "Build a strong content foundation by creating valuable resources that answer common questions in your industry.",
    });

    recommendations.push({
      type: "seo",
      action: "Optimize existing content for featured snippets",
      reason:
        "Structure your content with clear headings, bullet points, and direct answers to questions that your audience asks.",
    });
  }

  return recommendations;
}
