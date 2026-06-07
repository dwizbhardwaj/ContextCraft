"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Link as LinkIcon, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

const ACCEPT = ".pdf,.txt,.md";
const ACCEPT_MIME = ["application/pdf", "text/plain", "text/markdown"];

interface UploadZoneProps {
  onFiles: (files: File[]) => void;
  onUrl: (url: string) => void;
  disabled?: boolean;
}

type Tab = "files" | "url";

function isAccepted(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith(".pdf") ||
    lower.endsWith(".txt") ||
    lower.endsWith(".md") ||
    ACCEPT_MIME.includes(file.type)
  );
}

export function UploadZone({ onFiles, onUrl, disabled }: UploadZoneProps) {
  const [tab, setTab] = useState<Tab>("files");
  const [dragging, setDragging] = useState(false);
  const [url, setUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files).filter(isAccepted);
    if (files.length) onFiles(files);
  };

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter(isAccepted);
    if (files.length) onFiles(files);
    e.target.value = "";
  };

  const submitUrl = () => {
    const trimmed = url.trim();
    if (trimmed) {
      onUrl(trimmed);
      setUrl("");
    }
  };

  return (
    <div className="glass rounded-2xl bg-glass-gradient p-1.5">
      {/* Tabs */}
      <div className="mb-1.5 flex gap-1 rounded-xl bg-bg-900/60 p-1">
        {(["files", "url"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "relative flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              tab === t ? "text-white" : "text-[var(--text-muted)] hover:text-white",
            )}
          >
            {tab === t && (
              <motion.span
                layoutId="upload-tab"
                className="absolute inset-0 rounded-lg bg-accent-500/15 ring-1 ring-accent-500/30"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
              {t === "files" ? (
                <FileText className="h-4 w-4" />
              ) : (
                <LinkIcon className="h-4 w-4" />
              )}
              {t === "files" ? "Upload files" : "From URL"}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "files" ? (
          <motion.div
            key="files"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
              }}
              className={cn(
                "relative grid cursor-pointer place-items-center rounded-xl px-6 py-12 text-center",
                "transition-colors duration-200",
                dragging ? "bg-accent-500/10" : "hover:bg-white/[0.03]",
                disabled && "pointer-events-none opacity-60",
              )}
            >
              {/* Animated dashed border */}
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 rounded-xl border-2 border-dashed transition-colors",
                  dragging ? "border-accent-500" : "border-[var(--border-strong)]",
                )}
              />
              <motion.div
                animate={dragging ? { y: -6, scale: 1.08 } : { y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className="relative grid h-16 w-16 place-items-center rounded-2xl bg-accent-gradient shadow-glow"
              >
                <UploadCloud className="h-8 w-8 text-white" />
              </motion.div>
              <p className="relative mt-4 font-heading text-lg font-semibold">
                {dragging ? "Drop to upload" : "Drag & drop your files"}
              </p>
              <p className="relative mt-1 text-sm text-[var(--text-secondary)]">
                or click to browse · PDF, .txt, .md · up to 50 MB
              </p>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                multiple
                onChange={handleSelect}
                className="hidden"
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="url"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-3 px-4 py-8 sm:flex-row sm:items-end"
          >
            <Input
              wrapperClassName="flex-1"
              label="Web page URL"
              placeholder="https://example.com/article"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitUrl()}
              iconLeft={<LinkIcon className="h-4 w-4" />}
              inputMode="url"
            />
            <Button onClick={submitUrl} disabled={disabled || !url.trim()}>
              Add URL
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
