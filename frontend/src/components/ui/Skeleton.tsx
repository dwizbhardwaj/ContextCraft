"use client";

import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Convenience shape presets. */
  variant?: "rect" | "text" | "circle";
}

/**
 * Shimmer loading placeholder. Compose these to build skeleton screens, or
 * use the `SkeletonText` / `SkeletonCard` helpers below.
 */
export function Skeleton({
  variant = "rect",
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden bg-bg-800",
        "before:absolute before:inset-0 before:content-['']",
        "before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent",
        "before:bg-[length:200%_100%]",
        "before:animate-[shimmer_1.5s_infinite]",
        variant === "text" && "h-4 rounded",
        variant === "circle" && "rounded-full",
        variant === "rect" && "rounded-lg",
        className,
      )}
      {...props}
    />
  );
}

/** Multi-line text skeleton; last line is shortened. */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2.5", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          className={cn(i === lines - 1 && "w-2/3")}
        />
      ))}
    </div>
  );
}

/** Card-shaped skeleton with avatar, title, and body lines. */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "glass rounded-2xl p-5",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="h-10 w-10" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-1/2" />
          <Skeleton variant="text" className="h-3 w-1/3" />
        </div>
      </div>
      <SkeletonText lines={3} className="mt-5" />
    </div>
  );
}
