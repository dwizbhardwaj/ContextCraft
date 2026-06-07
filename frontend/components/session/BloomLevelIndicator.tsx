"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const LEVELS = [
  { name: "Remember", color: "bg-coral-400", text: "text-coral-400" },
  { name: "Understand", color: "bg-amber-400", text: "text-amber-400" },
  { name: "Apply", color: "bg-teal-400", text: "text-teal-400" },
  { name: "Analyze", color: "bg-accent-400", text: "text-accent-400" },
  { name: "Evaluate", color: "bg-accent-500", text: "text-accent-400" },
  { name: "Create", color: "bg-green-400", text: "text-green-400" },
];

export function BloomLevelIndicator({ level }: { level: number }) {
  const current = Math.max(1, Math.min(6, level));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-secondary)]">
          Bloom Level
        </h3>
        <span className={cn("text-sm font-semibold", LEVELS[current - 1].text)}>
          {LEVELS[current - 1].name}
        </span>
      </div>

      <div className="flex gap-1.5">
        {LEVELS.map((lvl, i) => {
          const reached = i < current;
          return (
            <div key={lvl.name} className="flex-1">
              <div className="h-2 overflow-hidden rounded-full bg-bg-800">
                <motion.div
                  initial={false}
                  animate={{ width: reached ? "100%" : "0%" }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                  className={cn("h-full rounded-full", lvl.color)}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[10px] text-[var(--text-muted)]">
        <span>Remember</span>
        <span>Create</span>
      </div>
    </div>
  );
}
