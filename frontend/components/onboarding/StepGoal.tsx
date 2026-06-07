"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/utils";
import { TOPIC_SUGGESTIONS } from "./types";

interface StepGoalProps {
  goal: string;
  topics: string[];
  onGoalChange: (value: string) => void;
  onToggleTopic: (topic: string) => void;
}

export function StepGoal({
  goal,
  topics,
  onGoalChange,
  onToggleTopic,
}: StepGoalProps) {
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold sm:text-3xl">
        What do you want to learn?
      </h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Tell us your goal in your own words, and pick any topics that fit.
      </p>

      <div className="mt-8 space-y-6">
        <Textarea
          label="Your learning goal"
          placeholder="e.g. I want to understand how neural networks actually work…"
          value={goal}
          onChange={(e) => onGoalChange(e.target.value)}
          autoResize
          rows={3}
          maxLength={500}
        />

        <div>
          <p className="mb-3 text-sm font-medium text-[var(--text-secondary)]">
            Suggested topics
          </p>
          <div className="flex flex-wrap gap-2.5">
            {TOPIC_SUGGESTIONS.map((topic) => {
              const selected = topics.includes(topic);
              return (
                <motion.button
                  key={topic}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onToggleTopic(topic)}
                  aria-pressed={selected}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium",
                    "ring-1 transition-colors duration-200",
                    selected
                      ? "bg-accent-500/15 text-accent-400 ring-accent-500/40 shadow-glow-sm"
                      : "bg-white/5 text-[var(--text-secondary)] ring-[var(--border-subtle)] hover:text-white",
                  )}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  {topic}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
