"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import type { BadgeInfo } from "@/lib/api";
import { badgeIcon } from "./badgeIcons";

interface Props {
  badge: BadgeInfo | null;
  onDismiss: () => void;
}

/** Full-screen celebration overlay; confetti + auto-dismiss after 4s. */
export function AchievementOverlay({ badge, onDismiss }: Props) {
  useEffect(() => {
    if (!badge) return;

    // Burst of confetti from both lower corners.
    const fire = () => {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { x: 0.2, y: 0.8 },
        colors: ["#7c6aff", "#a78bfa", "#2dd4bf", "#fbbf24"],
      });
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { x: 0.8, y: 0.8 },
        colors: ["#7c6aff", "#a78bfa", "#2dd4bf", "#fbbf24"],
      });
    };
    fire();
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [badge, onDismiss]);

  const Icon = badge ? badgeIcon(badge.icon) : null;

  return (
    <AnimatePresence>
      {badge && Icon && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
          className="fixed inset-0 z-[70] grid place-items-center bg-bg-950/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.7, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="flex flex-col items-center text-center"
          >
            <p className="mb-4 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-accent-400">
              Achievement Unlocked
            </p>
            <motion.div
              animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.06, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="grid h-32 w-32 place-items-center rounded-3xl bg-accent-gradient shadow-glow"
            >
              <Icon className="h-16 w-16 text-white" />
            </motion.div>
            <h2 className="mt-6 font-heading text-3xl font-bold gradient-text">
              {badge.name}
            </h2>
            <p className="mt-2 max-w-xs text-sm text-[var(--text-secondary)]">
              {badge.description}
            </p>
            <p className="mt-6 text-xs text-[var(--text-muted)]">Tap to dismiss</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
