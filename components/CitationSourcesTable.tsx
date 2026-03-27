"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CitationDomain } from "@/types/analysis";

interface CitationSourcesTableProps {
  citations: CitationDomain[];
}

const DOMAIN_ICONS: Record<string, string> = {
  "wikipedia.org": "📚",
  "reddit.com": "🔴",
  "medium.com": "📝",
  "github.com": "💻",
  "stackoverflow.com": "📦",
  "youtube.com": "🎬",
  "twitter.com": "🐦",
  "linkedin.com": "💼",
  "forbes.com": "📰",
  "techcrunch.com": "🚀",
};

export function CitationSourcesTable({
  citations,
}: CitationSourcesTableProps) {
  const sortedCitations = [...citations].sort((a, b) => b.count - a.count);

  const getDomainIcon = (domain: string): string => {
    for (const [key, icon] of Object.entries(DOMAIN_ICONS)) {
      if (domain.includes(key.split(".")[0])) {
        return icon;
      }
    }
    return "🔗";
  };

  return (
    <Card className="border-white/10 bg-slate-900/50 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <svg
            className="w-5 h-5 text-cyan-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          </svg>
          Citation Sources
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedCitations.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-500">No citations detected</p>
            <p className="text-slate-600 text-sm mt-2">
              LLM responses may not always include source URLs
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-slate-400">Domain</TableHead>
                  <TableHead className="text-slate-400 text-right">
                    References
                  </TableHead>
                  <TableHead className="text-slate-400 text-right">
                    % of Total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedCitations.slice(0, 15).map((citation, index) => (
                  <TableRow
                    key={index}
                    className="border-white/5 hover:bg-white/5"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {getDomainIcon(citation.domain)}
                        </span>
                        <span className="text-slate-300">
                          {citation.domain}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-slate-300 font-mono">
                      {citation.count}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                            style={{ width: `${citation.percentage}%` }}
                          />
                        </div>
                        <span className="text-slate-400 font-mono text-sm w-12 text-right">
                          {citation.percentage}%
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
