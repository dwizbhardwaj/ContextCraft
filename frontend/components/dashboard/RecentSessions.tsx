"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Play, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { SessionListItem } from "@/lib/api";

const BLOOM_NAMES = ["Remember", "Understand", "Apply", "Analyze", "Evaluate", "Create"];

function scoreColor(score: number): "green" | "amber" | "coral" {
  if (score >= 70) return "green";
  if (score >= 40) return "amber";
  return "coral";
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

interface RecentSessionsProps {
  sessions: SessionListItem[];
  filterConcept: string | null;
  onClearFilter: () => void;
}

export function RecentSessions({
  sessions,
  filterConcept,
  onClearFilter,
}: RecentSessionsProps) {
  const filtered = filterConcept
    ? sessions.filter((s) => s.concepts.includes(filterConcept))
    : sessions;

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold">Recent Sessions</h3>
        {filterConcept && (
          <button
            onClick={onClearFilter}
            className="inline-flex items-center gap-1 rounded-full bg-accent-500/15 px-2.5 py-1 text-xs font-medium text-accent-400"
          >
            {filterConcept}
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--text-muted)]">
          {filterConcept
            ? "No sessions cover this concept yet."
            : "No sessions yet. Start one from your library."}
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((s, i) => (
            <motion.li
              key={s.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 rounded-xl bg-bg-900/50 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" title={s.documentTitle}>
                  {s.documentTitle}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {fmtDate(s.startedAt)} · {BLOOM_NAMES[s.bloomLevelReached - 1]} ·{" "}
                  {s.totalQuestions} Q
                </p>
              </div>
              <Badge color={scoreColor(s.avgScore)}>{Math.round(s.avgScore)}%</Badge>
              <Link
                href={`/learn/${s.id}`}
                className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
              >
                <Play className="h-3.5 w-3.5" />
                Resume
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
