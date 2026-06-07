"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  /** Helper text shown below when there is no error. */
  hint?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  /** Wrapper className; `className` targets the input element itself. */
  wrapperClassName?: string;
}

/**
 * Dark-themed text input with label, error/hint, and optional side icons.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      iconLeft,
      iconRight,
      id,
      className,
      wrapperClassName,
      disabled,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;

    return (
      <div className={cn("w-full", wrapperClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {iconLeft && (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
              {iconLeft}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className={cn(
              "h-11 w-full rounded-lg bg-bg-900 text-sm text-[var(--text-primary)]",
              "ring-1 ring-[var(--border-subtle)] transition-all duration-200",
              "placeholder:text-[var(--text-muted)]",
              "outline-none focus:ring-2 focus:ring-accent-500/60",
              "disabled:cursor-not-allowed disabled:opacity-60",
              iconLeft ? "pl-10" : "pl-3.5",
              iconRight ? "pr-10" : "pr-3.5",
              error && "ring-coral-400/70 focus:ring-coral-400/70",
              className,
            )}
            {...props}
          />

          {iconRight && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
              {iconRight}
            </span>
          )}
        </div>

        {error ? (
          <p
            id={`${inputId}-error`}
            className="mt-1.5 text-xs text-coral-400"
          >
            {error}
          </p>
        ) : hint ? (
          <p
            id={`${inputId}-hint`}
            className="mt-1.5 text-xs text-[var(--text-muted)]"
          >
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
