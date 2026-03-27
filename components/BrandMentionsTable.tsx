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
import { Badge } from "@/components/ui/badge";
import { BrandMention } from "@/types/analysis";

interface BrandMentionsTableProps {
  mentions: BrandMention[];
  targetBrand: string;
}

export function BrandMentionsTable({
  mentions,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  targetBrand,
}: BrandMentionsTableProps) {
  const sortedMentions = [...mentions].sort((a, b) => b.count - a.count);

  return (
    <Card className="border-white/10 bg-slate-900/50 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <svg
            className="w-5 h-5 text-violet-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
          Brand Mentions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedMentions.length === 0 ? (
          <p className="text-slate-500 text-center py-8">
            No brand mentions detected
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-slate-400">Brand</TableHead>
                  <TableHead className="text-slate-400 text-right">
                    Mentions
                  </TableHead>
                  <TableHead className="text-slate-400 text-right">
                    Share
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedMentions.slice(0, 15).map((mention, index) => (
                  <TableRow
                    key={index}
                    className={`border-white/5 hover:bg-white/5 ${
                      mention.isTarget ? "bg-violet-500/10" : ""
                    }`}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            mention.isTarget
                              ? "text-violet-400"
                              : "text-slate-300"
                          }
                        >
                          {mention.brand}
                        </span>
                        {mention.isTarget && (
                          <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30 text-xs">
                            Your Brand
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-slate-300 font-mono">
                      {mention.count}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              mention.isTarget
                                ? "bg-violet-500"
                                : "bg-cyan-500"
                            }`}
                            style={{ width: `${mention.percentage}%` }}
                          />
                        </div>
                        <span className="text-slate-400 font-mono text-sm w-12 text-right">
                          {mention.percentage}%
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
