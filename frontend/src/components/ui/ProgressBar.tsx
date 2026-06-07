"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  /** Current value, 0–100. Clamped to range. */
  value: number;
  /** Show the numeric percentage label. */
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  /** Override the auto color thresholds with a fixed color. */
  color?: "auto" | "purple" | "teal" | "amber" | "coral" | "green";
  className?: string;
  /** Accessible label describing what the bar measures. */
  ariaLabel?: string;
}

const TRACK_HEIGHT = { sm: "h-1.5", md: "h-2.5", lg: "h-3.5" };

const FILL_COLOR = {
  purple: "bg-accent-500",
  teal: "bg-teal-400",
  amber: "bg-amber-400",
  coral: "bg-coral-400",
  green: "bg-green-400",
};

function autoColor(pct: number): keyof typeof FILL_COLOR {
  if (pct > 70) return "green";
  if (pct >= 40) return "amber";
  return "coral";
}

/**
 * Animated progress bar. By default the fill color reflects the value:
 * green above 70%, amber 40–70%, coral below 40%.
 */
export function ProgressBar({
  value,
  showLabel = false,
  size = "md",
  color = "auto",
  className,
  ariaLabel = "Progress",
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  const resolved = color === "auto" ? autoColor(pct) : color;

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={ariaLabel}
          className={cn(
            "relative w-full overflow-hidden rounded-full bg-bg-800",
            TRACK_HEIGHT[size],
          )}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "h-full rounded-full",
              FILL_COLOR[resolved],
            )}
          />
        </div>

        {showLabel && (
          <span className="w-10 shrink-0 text-right text-xs font-medium tabular-nums text-[var(--text-secondary)]">
            {Math.round(pct)}%
          </span>
        )}
      </div>
    </div>
  );
}
