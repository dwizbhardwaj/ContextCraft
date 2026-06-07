"use client";

import { motion } from "framer-motion";
import { Library as LibraryIcon, FileText, Link as LinkIcon } from "lucide-react";

interface EmptyStateProps {
  onBrowse?: () => void;
}

/**
 * Illustrated empty state shown when the user has no documents yet.
 */
export function EmptyState({ onBrowse }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass flex flex-col items-center rounded-2xl bg-glass-gradient px-6 py-16 text-center"
    >
      {/* Illustrated placeholder */}
      <div className="relative mb-6 h-28 w-28">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 grid place-items-center rounded-3xl bg-accent-gradient shadow-glow"
        >
          <LibraryIcon className="h-12 w-12 text-white" />
        </motion.div>
        <motion.span
          animate={{ rotate: [0, -8, 0], y: [0, -4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-3 -top-2 grid h-10 w-10 place-items-center rounded-xl bg-bg-800 ring-1 ring-white/10"
        >
          <FileText className="h-5 w-5 text-teal-400" />
        </motion.span>
        <motion.span
          animate={{ rotate: [0, 8, 0], y: [0, 4, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-2 -right-3 grid h-10 w-10 place-items-center rounded-xl bg-bg-800 ring-1 ring-white/10"
        >
          <LinkIcon className="h-5 w-5 text-amber-400" />
        </motion.span>
      </div>

      <h3 className="font-heading text-xl font-semibold">Your library is empty</h3>
      <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
        Upload a PDF, text file, or paste a URL to build your first knowledge
        base. ContextCraft will chunk, embed, and prep it for learning.
      </p>

      {onBrowse && (
        <button
          onClick={onBrowse}
          className="mt-6 rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow-sm transition-shadow hover:shadow-glow"
        >
          Upload your first document
        </button>
      )}
    </motion.div>
  );
}
