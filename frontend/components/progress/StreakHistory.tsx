"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";

interface Props {
  current: number;
  longest: number;
}

const MILESTONES = [7, 30, 100];

export function StreakHistory({ current, longest }: Props) {
  const scaleMax = Math.max(100, longest, current);

  const Bar = ({
    label,
    value,
    color,
  }: {
    label: string;
    value: number;
    color: string;
  }) => (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-[var(--text-secondary)]">{label}</span>
        <span className="font-semibold tabular-nums">{value} days</span>
      </div>
      <div className="relative h-4 overflow-hidden rounded-full bg-bg-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / scaleMax) * 100}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full rounded-full ${color}`}
        />
        {/* Milestone markers */}
        {MILESTONES.filter((m) => m <= scaleMax).map((m) => (
          <span
            key={m}
            title={`${m}-day milestone`}
            className="absolute top-0 h-full w-px bg-white/40"
            style={{ left: `${(m / scaleMax) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-400/15 text-amber-400">
          <Flame className="h-4 w-4" fill="currentColor" />
        </span>
        <h3 className="font-heading text-lg font-semibold">Streak History</h3>
      </div>

      <div className="space-y-4">
        <Bar label="Current streak" value={current} color="bg-amber-400" />
        <Bar label="Longest streak" value={longest} color="bg-accent-gradient" />
      </div>

      <div className="mt-3 flex justify-between text-[10px] text-[var(--text-muted)]">
        {MILESTONES.map((m) => (
          <span key={m}>{m}d</span>
        ))}
      </div>
    </div>
  );
}
