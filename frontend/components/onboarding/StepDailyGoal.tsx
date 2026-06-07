"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ProgressRing } from "./ProgressRing";
import { DAILY_GOAL_OPTIONS } from "./types";

interface StepDailyGoalProps {
  value: number;
  onChange: (minutes: number) => void;
}

const MAX = DAILY_GOAL_OPTIONS[DAILY_GOAL_OPTIONS.length - 1];

export function StepDailyGoal({ value, onChange }: StepDailyGoalProps) {
  // Snap the slider (indexed 0–3) to the discrete goal options.
  const index = Math.max(0, DAILY_GOAL_OPTIONS.indexOf(value as 15 | 30 | 45 | 60));

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold sm:text-3xl">
        Set your daily goal
      </h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        How much time do you want to invest each day?
      </p>

      <div className="mt-8 flex flex-col items-center gap-8">
        <ProgressRing
          progress={value / MAX}
          value={value}
          caption="minutes / day"
        />

        <div className="w-full max-w-sm">
          <input
            type="range"
            min={0}
            max={DAILY_GOAL_OPTIONS.length - 1}
            step={1}
            value={index}
            onChange={(e) =>
              onChange(DAILY_GOAL_OPTIONS[Number(e.target.value)])
            }
            aria-label="Daily goal in minutes"
            aria-valuetext={`${value} minutes`}
            className="goal-slider w-full"
          />

          <div className="mt-3 flex justify-between">
            {DAILY_GOAL_OPTIONS.map((option) => {
              const active = option === value;
              return (
                <motion.button
                  key={option}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onChange(option)}
                  className={cn(
                    "text-sm font-medium tabular-nums transition-colors",
                    active
                      ? "text-accent-400"
                      : "text-[var(--text-muted)] hover:text-white",
                  )}
                >
                  {option}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
