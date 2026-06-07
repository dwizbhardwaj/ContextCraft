"use client";

import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { badgeIcon } from "./badgeIcons";
import type { BadgeInfo } from "@/lib/api";

export function BadgeGrid({ badges }: { badges: BadgeInfo[] }) {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold">Badge Collection</h3>
        <span className="text-sm text-[var(--text-muted)]">
          {unlockedCount}/{badges.length}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
        {badges.map((badge, i) => {
          const Icon = badgeIcon(badge.icon);
          const mystery = badge.hidden && !badge.unlocked;
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              title={
                mystery
                  ? "Hidden achievement"
                  : `${badge.name} — ${badge.description}`
              }
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl p-3 text-center transition-colors",
                badge.unlocked
                  ? "bg-accent-500/10 ring-1 ring-accent-500/30"
                  : "bg-bg-900/50 ring-1 ring-[var(--border-subtle)]",
              )}
            >
              <span
                className={cn(
                  "grid h-12 w-12 place-items-center rounded-xl",
                  badge.unlocked
                    ? "bg-accent-gradient text-white shadow-glow-sm"
                    : "bg-white/5 text-[var(--text-muted)]",
                )}
              >
                {mystery ? <Lock className="h-5 w-5" /> : <Icon className="h-6 w-6" />}
              </span>
              <span
                className={cn(
                  "line-clamp-2 text-[11px] font-medium leading-tight",
                  badge.unlocked
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)]",
                )}
              >
                {mystery ? "???" : badge.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
