"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export function RelatedChunks({ chunks }: { chunks: string[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-bg-900/40">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Toggle related excerpts"
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
          <FileText className="h-4 w-4" />
          Related excerpts
          {chunks.length > 0 && (
            <span className="rounded-full bg-white/5 px-1.5 text-xs text-[var(--text-muted)]">
              {chunks.length}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-[var(--text-muted)] transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 px-4 pb-4">
              {chunks.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Context excerpts will appear here as you answer.
                </p>
              ) : (
                chunks.map((chunk, i) => (
                  <p
                    key={i}
                    className="line-clamp-4 rounded-lg bg-bg-800/60 p-3 text-xs leading-relaxed text-[var(--text-secondary)]"
                  >
                    {chunk}
                  </p>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
