"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/components/session/CountUp";
import type { GamificationProfile } from "@/lib/api";

export function LevelProgress({ profile }: { profile: GamificationProfile }) {
  const max = profile.xpForNextLevel === 0;
  const pct = max
    ? 100
    : Math.min(100, (profile.xpIntoLevel / profile.xpForNextLevel) * 100);

  return (
    <div className="glass rounded-2xl bg-glass-gradient p-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
            Level {profile.level}
          </p>
          <h2 className="font-heading text-3xl font-bold gradient-text">
            {profile.levelTitle}
          </h2>
        </div>
        <div className="text-right">
          <p className="font-heading text-2xl font-bold">
            <CountUp value={profile.xp} /> XP
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {max
              ? "Max level reached"
              : `${profile.xpIntoLevel} / ${profile.xpForNextLevel} to Lvl ${profile.level + 1}`}
          </p>
        </div>
      </div>

      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-bg-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-accent-gradient"
        />
      </div>
    </div>
  );
}
