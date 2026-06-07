"use client";

import { cn } from "@/lib/utils";

export type SpinnerVariant = "ring" | "dots" | "pulse";
export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  className?: string;
  /** Accessible label for screen readers. */
  label?: string;
}

const SIZE: Record<SpinnerSize, string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

const DOT_SIZE: Record<SpinnerSize, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
};

/**
 * Loading spinner in the accent color with three visual variants.
 */
export function Spinner({
  variant = "ring",
  size = "md",
  className,
  label = "Loading",
}: SpinnerProps) {
  if (variant === "dots") {
    return (
      <span
        role="status"
        aria-label={label}
        className={cn("inline-flex items-center gap-1", className)}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn(
              "rounded-full bg-accent-500",
              DOT_SIZE[size],
            )}
            style={{
              animation: "typing-bounce 1.2s ease-in-out infinite",
              animationDelay: `${i * 0.16}s`,
            }}
          />
        ))}
      </span>
    );
  }

  if (variant === "pulse") {
    return (
      <span
        role="status"
        aria-label={label}
        className={cn("relative inline-flex", SIZE[size], className)}
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-accent-500/60" />
        <span className="relative inline-flex h-full w-full rounded-full bg-accent-500" />
      </span>
    );
  }

  // ring
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block animate-spin rounded-full border-2 border-accent-500/25 border-t-accent-500",
        SIZE[size],
        className,
      )}
    />
  );
}
