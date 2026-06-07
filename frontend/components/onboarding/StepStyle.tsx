"use client";

import { motion } from "framer-motion";
import { Zap, BookOpen, ListOrdered, Shuffle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LearningStyle } from "./types";

interface StyleOption {
  value: LearningStyle;
  title: string;
  body: string;
  icon: LucideIcon;
}

const OPTIONS: StyleOption[] = [
  {
    value: "quick_quizzes",
    title: "Quick Quizzes",
    body: "Short, frequent questions to test and reinforce recall.",
    icon: Zap,
  },
  {
    value: "deep_dives",
    title: "Deep Dives",
    body: "Longer, exploratory dialogue that builds rich understanding.",
    icon: BookOpen,
  },
  {
    value: "step_by_step",
    title: "Step-by-Step",
    body: "Guided, incremental progression through each concept.",
    icon: ListOrdered,
  },
  {
    value: "mixed",
    title: "Mixed",
    body: "A balanced blend that adapts to the moment.",
    icon: Shuffle,
  },
];

interface StepStyleProps {
  value: LearningStyle | null;
  onSelect: (value: LearningStyle) => void;
}

export function StepStyle({ value, onSelect }: StepStyleProps) {
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold sm:text-3xl">
        How do you learn best?
      </h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Pick the style that suits you. You can change this anytime.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = value === option.value;
          return (
            <motion.button
              key={option.value}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(option.value)}
              aria-pressed={selected}
              className={cn(
                "group flex flex-col items-start gap-3 rounded-2xl p-5 text-left",
                "ring-1 transition-all duration-200",
                selected
                  ? "bg-accent-500/10 ring-accent-500/50 shadow-glow"
                  : "glass ring-[var(--border-subtle)] hover:ring-accent-500/30",
              )}
            >
              <span
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-xl transition-colors",
                  selected
                    ? "bg-accent-gradient text-white"
                    : "bg-white/5 text-accent-400",
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-heading text-base font-semibold">
                {option.title}
              </span>
              <span className="text-sm text-[var(--text-secondary)]">
                {option.body}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
