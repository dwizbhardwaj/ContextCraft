"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref" | "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables interaction. */
  loading?: boolean;
  /** Icon rendered before the label. */
  leftIcon?: React.ReactNode;
  /** Icon rendered after the label. */
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
}

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-500 text-white shadow-glow-sm hover:shadow-glow hover:bg-accent-500/90",
  secondary:
    "bg-white/5 text-white ring-1 ring-[var(--border-strong)] hover:bg-white/10",
  ghost: "bg-transparent text-[var(--text-secondary)] hover:bg-white/5 hover:text-white",
  danger:
    "bg-coral-400 text-bg-950 font-semibold shadow-glow-sm hover:bg-coral-400/90",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-lg",
  md: "h-11 px-5 text-sm gap-2 rounded-lg",
  lg: "h-12 px-7 text-base gap-2.5 rounded-xl",
};

/** Spinner border colors tuned to each variant's foreground. */
const SPINNER_BORDER: Record<ButtonVariant, string> = {
  primary: "border-white/30 border-t-white",
  secondary: "border-white/30 border-t-white",
  ghost: "border-accent-500/30 border-t-accent-500",
  danger: "border-bg-950/30 border-t-bg-950",
};

const SPINNER_SIZE = { sm: "sm", md: "sm", lg: "md" } as const;

/**
 * Primary action button with variants, sizes, and a loading state.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        whileHover={isDisabled ? undefined : { scale: 1.03 }}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        disabled={isDisabled}
        aria-busy={loading}
        className={cn(
          "relative inline-flex items-center justify-center font-medium",
          "transition-colors duration-200 outline-none",
          "focus-visible:ring-2 focus-visible:ring-accent-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-950",
          "disabled:cursor-not-allowed disabled:opacity-60",
          VARIANT[variant],
          SIZE[size],
          className,
        )}
        {...props}
      >
        {loading && (
          <span className="absolute inset-0 grid place-items-center">
            <Spinner
              variant="ring"
              size={SPINNER_SIZE[size]}
              className={SPINNER_BORDER[variant]}
            />
          </span>
        )}
        <span
          className={cn(
            "inline-flex items-center gap-2",
            loading && "opacity-0",
          )}
        >
          {leftIcon && <span className="shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="shrink-0">{rightIcon}</span>}
        </span>
      </motion.button>
    );
  },
);

Button.displayName = "Button";
