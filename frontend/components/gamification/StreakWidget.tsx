"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGamification } from "./GamificationProvider";

/** Compact streak + level readout for the sidebar. Updates via context. */
export function StreakWidget({ collapsed = false }: { collapsed?: boolean }) {
  const { profile } = useGamification();
  const streak = profile?.currentStreak ?? 0;
  const level = profile?.level ?? 1;

  if (collapsed) {
    return (
      <div
        className="flex items-center justify-center rounded-lg bg-white/5 py-2"
        title={`${streak}-day streak · Level ${level}`}
      >
        <motion.span
          animate={streak > 0 ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Flame
            className={cn(
              "h-5 w-5",
              streak > 0 ? "text-amber-400" : "text-[var(--text-muted)]",
            )}
            fill={streak > 0 ? "currentColor" : "none"}
          />
        </motion.span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2">
      <motion.span
        animate={streak > 0 ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Flame
          className={cn(
            "h-5 w-5",
            streak > 0 ? "text-amber-400" : "text-[var(--text-muted)]",
          )}
          fill={streak > 0 ? "currentColor" : "none"}
        />
      </motion.span>
      <div className="min-w-0 leading-tight">
        <p className="text-sm font-semibold tabular-nums">
          {streak} day{streak === 1 ? "" : "s"}
        </p>
        <p className="text-[10px] text-[var(--text-muted)]">
          Lvl {level} · {profile?.levelTitle ?? "Novice"}
        </p>
      </div>
    </div>
  );
}
