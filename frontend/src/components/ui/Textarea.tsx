"use client";

import { forwardRef, useId, useEffect, useRef, useImperativeHandle } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  /** Grow height to fit content as the user types. */
  autoResize?: boolean;
  /** Max height in px when autoResize is on; scrolls beyond this. */
  maxHeight?: number;
  wrapperClassName?: string;
}

/**
 * Dark-themed multi-line text field with optional auto-resize.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      autoResize = false,
      maxHeight = 320,
      id,
      className,
      wrapperClassName,
      value,
      defaultValue,
      onChange,
      rows = 3,
      ...props
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const innerRef = useRef<HTMLTextAreaElement>(null);

    // Expose the inner node through the forwarded ref.
    useImperativeHandle(forwardedRef, () => innerRef.current as HTMLTextAreaElement);

    const resize = () => {
      const el = innerRef.current;
      if (!el || !autoResize) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    };

    // Resize on mount and whenever a controlled value changes.
    useEffect(() => {
      resize();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, autoResize, maxHeight]);

    const describedBy = error
      ? `${textareaId}-error`
      : hint
        ? `${textareaId}-hint`
        : undefined;

    return (
      <div className={cn("w-full", wrapperClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}

        <textarea
          ref={innerRef}
          id={textareaId}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          onChange={(e) => {
            onChange?.(e);
            resize();
          }}
          style={autoResize ? { maxHeight } : undefined}
          className={cn(
            "w-full rounded-lg bg-bg-900 px-3.5 py-2.5 text-sm text-[var(--text-primary)]",
            "ring-1 ring-[var(--border-subtle)] transition-all duration-200",
            "placeholder:text-[var(--text-muted)]",
            "outline-none focus:ring-2 focus:ring-accent-500/60",
            "disabled:cursor-not-allowed disabled:opacity-60",
            autoResize ? "resize-none overflow-y-auto" : "resize-y",
            error && "ring-coral-400/70 focus:ring-coral-400/70",
            className,
          )}
          {...props}
        />

        {error ? (
          <p id={`${textareaId}-error`} className="mt-1.5 text-xs text-coral-400">
            {error}
          </p>
        ) : hint ? (
          <p
            id={`${textareaId}-hint`}
            className="mt-1.5 text-xs text-[var(--text-muted)]"
          >
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
