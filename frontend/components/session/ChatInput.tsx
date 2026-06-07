"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

const MAX_HEIGHT = 160;

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  };

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
    requestAnimationFrame(() => {
      if (ref.current) ref.current.style.height = "auto";
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    // Cmd/Ctrl + Enter to send.
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  const canSend = value.trim().length > 0 && !disabled;

  return (
    <div className="border-t border-[var(--border-subtle)] bg-bg-950/60 p-4 backdrop-blur">
      <div className="flex items-end gap-3">
        <div className="relative flex-1">
          <textarea
            ref={ref}
            rows={1}
            value={value}
            disabled={disabled}
            onChange={(e) => {
              setValue(e.target.value);
              resize();
            }}
            onKeyDown={onKeyDown}
            placeholder={disabled ? "ContextCraft is thinking…" : "Type your answer…"}
            className={cn(
              "w-full resize-none rounded-xl bg-bg-900 px-4 py-3 text-sm text-[var(--text-primary)]",
              "ring-1 ring-[var(--border-subtle)] transition-all",
              "placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-accent-500/60",
              "disabled:opacity-60",
            )}
          />
          <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] text-[var(--text-muted)]">
            ⌘↵
          </span>
        </div>
        <motion.button
          whileHover={canSend ? { scale: 1.05 } : undefined}
          whileTap={canSend ? { scale: 0.95 } : undefined}
          onClick={submit}
          disabled={!canSend}
          aria-label="Send answer"
          className={cn(
            "grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-colors",
            canSend
              ? "bg-accent-500 text-white shadow-glow-sm hover:shadow-glow"
              : "cursor-not-allowed bg-white/5 text-[var(--text-muted)]",
          )}
        >
          <Send className="h-5 w-5" />
        </motion.button>
      </div>
    </div>
  );
}
