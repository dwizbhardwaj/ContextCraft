"use client";

import * as RadixTooltip from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  /** Delay before showing, in ms. */
  delayDuration?: number;
  className?: string;
}

/**
 * Provider so consumers can wrap their app root once (optional — Tooltip
 * also includes its own provider fallback).
 */
export const TooltipProvider = RadixTooltip.Provider;

/**
 * Dark-themed tooltip built on Radix.
 */
export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  delayDuration = 200,
  className,
}: TooltipProps) {
  return (
    <RadixTooltip.Provider delayDuration={delayDuration}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            align={align}
            sideOffset={6}
            className={cn(
              "tooltip-content z-50 max-w-xs rounded-lg bg-bg-800 px-2.5 py-1.5 text-xs text-[var(--text-primary)]",
              "shadow-glass ring-1 ring-[var(--border-strong)]",
              className,
            )}
          >
            {content}
            <RadixTooltip.Arrow className="fill-bg-800" />
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}
