"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Target } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { WeakConcept } from "@/lib/api";

export function WeakSpots({ concepts }: { concepts: WeakConcept[] }) {
  const router = useRouter();

  const practice = (c: WeakConcept) => {
    // Start a targeted session on the concept's source document.
    if (c.documentId) router.push(`/learn?doc=${c.documentId}`);
    else router.push("/library");
  };

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-coral-400/15 text-coral-400">
          <Target className="h-4 w-4" />
        </span>
        <h3 className="font-heading text-lg font-semibold">Weak Spots</h3>
      </div>

      {concepts.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--text-muted)]">
          No weak spots yet — keep learning to surface areas to review.
        </p>
      ) : (
        <ul className="space-y-4">
          {concepts.map((c, i) => (
            <motion.li
              key={`${c.concept}-${i}`}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.concept}</p>
                  {c.documentTitle && (
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {c.documentTitle}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => practice(c)}
                  className="shrink-0 rounded-lg bg-accent-500 px-3 py-1.5 text-xs font-semibold text-white shadow-glow-sm transition-shadow hover:shadow-glow"
                >
                  Practice Now
                </button>
              </div>
              <ProgressBar value={c.score} size="sm" />
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
