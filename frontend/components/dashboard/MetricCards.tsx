"use client";

import { motion } from "framer-motion";
import { Zap, Brain, Flame, Trophy } from "lucide-react";
import { CountUp } from "@/components/session/CountUp";
import type { DashboardStats } from "@/lib/api";

interface MetricCardsProps {
  stats: DashboardStats | null;
  loading?: boolean;
}

const CARDS = [
  { key: "totalSessions", label: "Total Sessions", icon: Zap, accent: "text-accent-400", ring: "ring-accent-500/30", glow: "bg-accent-500/15" },
  { key: "conceptsMastered", label: "Concepts Mastered", icon: Brain, accent: "text-green-400", ring: "ring-green-400/30", glow: "bg-green-400/15" },
  { key: "currentStreak", label: "Current Streak", icon: Flame, accent: "text-amber-400", ring: "ring-amber-400/30", glow: "bg-amber-400/15" },
  { key: "averageScore", label: "Average Score", icon: Trophy, accent: "text-accent-400", ring: "ring-accent-500/30", glow: "bg-accent-500/15" },
] as const;

export function MetricCards({ stats, loading }: MetricCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card, i) => {
        const Icon = card.icon;
        const value = stats ? (stats[card.key] as number) : 0;
        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, type: "spring", stiffness: 260, damping: 24 }}
            className="glass relative overflow-hidden rounded-2xl p-5"
          >
            <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl ${card.glow}`} />
            <div className="relative flex items-center justify-between">
              <span className={`grid h-11 w-11 place-items-center rounded-xl bg-white/5 ring-1 ${card.ring} ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="relative mt-4 font-heading text-3xl font-bold">
              {loading ? (
                <span className="text-[var(--text-muted)]">—</span>
              ) : (
                <span className={card.accent}>
                  <CountUp value={value} />
                  {card.key === "averageScore" && value > 0 ? "%" : ""}
                </span>
              )}
            </p>
            <p className="relative mt-1 text-xs uppercase tracking-wide text-[var(--text-muted)]">
              {card.label}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
