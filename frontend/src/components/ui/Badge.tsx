"use client";

import { cn } from "@/lib/utils";

export type BadgeColor = "purple" | "teal" | "amber" | "coral" | "green";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: BadgeColor;
  size?: BadgeSize;
  /** Renders a leading status dot. */
  dot?: boolean;
}

const COLOR: Record<BadgeColor, string> = {
  purple: "bg-accent-500/12 text-accent-400 ring-accent-500/30",
  teal: "bg-teal-400/12 text-teal-400 ring-teal-400/30",
  amber: "bg-amber-400/12 text-amber-400 ring-amber-400/30",
  coral: "bg-coral-400/12 text-coral-400 ring-coral-400/30",
  green: "bg-green-400/12 text-green-400 ring-green-400/30",
};

const DOT: Record<BadgeColor, string> = {
  purple: "bg-accent-400",
  teal: "bg-teal-400",
  amber: "bg-amber-400",
  coral: "bg-coral-400",
  green: "bg-green-400",
};

const SIZE: Record<BadgeSize, string> = {
  sm: "text-[11px] px-2 py-0.5 gap-1",
  md: "text-xs px-2.5 py-1 gap-1.5",
};

/**
 * Small status label color-coded to the design system palette.
 */
export function Badge({
  color = "purple",
  size = "md",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium ring-1",
        COLOR[color],
        SIZE[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", DOT[color])} />
      )}
      {children}
    </span>
  );
}
