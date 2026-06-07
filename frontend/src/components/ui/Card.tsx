"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export type CardVariant = "glass" | "elevated" | "flat";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Adds a subtle lift + glow on hover. */
  interactive?: boolean;
}

const VARIANT: Record<CardVariant, string> = {
  glass: "glass bg-glass-gradient",
  elevated: "bg-bg-800 ring-1 ring-[var(--border-subtle)] shadow-glass",
  flat: "bg-bg-900 ring-1 ring-[var(--border-subtle)]",
};

/**
 * Surface container with header/body/footer subcomponents.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = "glass", interactive = false, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl",
        VARIANT[variant],
        interactive &&
          "transition-all duration-300 hover:-translate-y-1 hover:shadow-glow-sm hover:border-accent-500/40",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export const CardHeader = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-1 border-b border-[var(--border-subtle)] p-5",
      className,
    )}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

export const CardTitle = forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("font-heading text-lg font-semibold", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

export const CardDescription = forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-[var(--text-secondary)]", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

export const CardBody = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5", className)} {...props} />
));
CardBody.displayName = "CardBody";

export const CardFooter = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center gap-3 border-t border-[var(--border-subtle)] p-5",
      className,
    )}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";
