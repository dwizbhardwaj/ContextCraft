"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flame } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { BloomLevelIndicator } from "./BloomLevelIndicator";
import { RelatedChunks } from "./RelatedChunks";
import { CountUp } from "./CountUp";
import type { ConceptScore } from "./useSession";

interface SessionStatsProps {
  bloomLevel: number;
  score: number;
  concepts: ConceptScore[];
  reviewConcepts: string[];
  streak: number;
  relatedChunks: string[];
}

export function SessionStats({
  bloomLevel,
  score,
  concepts,
  reviewConcepts,
  streak,
  relatedChunks,
}: SessionStatsProps) {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-5">
      {/* Score */}
      <div className="glass rounded-2xl bg-glass-gradient p-5 text-center">
        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
          Session score
        </p>
        <div className="mt-1 font-heading text-5xl font-bold gradient-text">
          <CountUp value={score} />
        </div>
        {streak >= 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-coral-400/30 bg-coral-400/10 px-3 py-1 text-xs font-semibold text-coral-400"
          >
            <motion.span
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Flame className="h-3.5 w-3.5" fill="currentColor" />
            </motion.span>
            {streak} in a row
          </motion.div>
        )}
      </div>

      {/* Bloom level */}
      <div className="glass rounded-2xl p-5">
        <BloomLevelIndicator level={bloomLevel} />
      </div>

      {/* Concepts mastered */}
      <div className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text-secondary)]">
          Concepts Mastered
        </h3>
        {concepts.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Concepts you demonstrate will show up here with mastery bars.
          </p>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {concepts.map((c) => (
                <motion.li
                  key={c.concept}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate text-[var(--text-primary)]">
                      {c.concept}
                    </span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {Math.round(c.score)}%
                    </span>
                  </div>
                  <ProgressBar value={c.score} size="sm" />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Concepts to review */}
      {reviewConcepts.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-secondary)]">
            Concepts to Review
          </h3>
          <div className="flex flex-wrap gap-2">
            {reviewConcepts.map((c) => (
              <span
                key={c}
                className="rounded-full border border-coral-400/30 bg-coral-400/10 px-3 py-1 text-xs font-medium text-coral-400"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Related chunks */}
      <RelatedChunks chunks={relatedChunks} />
    </div>
  );
}
