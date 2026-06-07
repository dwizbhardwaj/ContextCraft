"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  collapsed?: boolean;
}

/**
 * ContextCraft wordmark with an animated gradient sweep on the text.
 */
export function Logo({ collapsed = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <motion.div
        whileHover={{ rotate: 12, scale: 1.08 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-gradient shadow-glow-sm"
      >
        <Sparkles className="h-5 w-5 text-white" strokeWidth={2.25} />
      </motion.div>

      {!collapsed && (
        <motion.span
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "gradient-text animate-gradient-pan font-heading text-lg font-bold tracking-tight",
            "whitespace-nowrap",
          )}
        >
          ContextCraft
        </motion.span>
      )}
    </div>
  );
}
