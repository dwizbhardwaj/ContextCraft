"use client";

import { motion } from "framer-motion";
import {
  FileText,
  FileType,
  Link as LinkIcon,
  FileCode,
  Play,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import type { DocumentDTO, DocumentStep } from "@/lib/api";

interface DocumentCardProps {
  doc: DocumentDTO;
  progress?: number;
  onStartLearning: (doc: DocumentDTO) => void;
  onDelete: (doc: DocumentDTO) => void;
}

const TYPE_ICON = {
  pdf: FileType,
  txt: FileText,
  md: FileCode,
  url: LinkIcon,
} as const;

const STEP_LABEL: Record<DocumentStep, string> = {
  uploading: "Uploading",
  extracting: "Extracting",
  chunking: "Chunking",
  embedding: "Embedding",
  ready: "Ready",
  failed: "Failed",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function DocumentCard({
  doc,
  progress = 0,
  onStartLearning,
  onDelete,
}: DocumentCardProps) {
  const Icon = TYPE_ICON[doc.fileType] ?? FileText;
  const processing = doc.status === "processing";
  const ready = doc.status === "ready";
  const failed = doc.status === "failed";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl glass p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow-sm hover:ring-accent-500/30"
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
            failed ? "bg-coral-400/15 text-coral-400" : "bg-accent-500/15 text-accent-400",
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-base font-semibold" title={doc.title}>
            {doc.title}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {doc.fileType.toUpperCase()}
            {doc.pageCount ? ` · ${doc.pageCount} pages` : ""}
            {ready && doc.chunkCount ? ` · ${doc.chunkCount} chunks` : ""}
            {" · "}
            {formatDate(doc.createdAt)}
          </p>
        </div>

        {ready && <Badge color="green" dot>Ready</Badge>}
        {processing && <Badge color="amber" dot>Processing</Badge>}
        {failed && <Badge color="coral" dot>Failed</Badge>}
      </div>

      {/* Processing progress */}
      {processing && (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Spinner variant="ring" size="sm" />
            {doc.step ? STEP_LABEL[doc.step] : "Uploading"}…
          </div>
          <ProgressBar value={progress} color="purple" size="sm" />
        </div>
      )}

      {failed && (
        <p className="mt-4 flex items-start gap-1.5 text-xs text-coral-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-2">{doc.error ?? "Processing failed."}</span>
        </p>
      )}

      {/* Hover actions */}
      <div
        className={cn(
          "mt-4 flex items-center gap-2",
          "opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100",
        )}
      >
        <button
          onClick={() => onStartLearning(doc)}
          disabled={!ready}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            ready
              ? "bg-accent-500 text-white hover:bg-accent-500/90"
              : "cursor-not-allowed bg-white/5 text-[var(--text-muted)]",
          )}
        >
          <Play className="h-4 w-4" />
          Start Learning
        </button>
        <button
          onClick={() => onDelete(doc)}
          aria-label={`Delete ${doc.title}`}
          className="grid h-9 w-9 place-items-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-coral-400/10 hover:text-coral-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}
