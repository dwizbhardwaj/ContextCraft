"use client";

import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

interface Turn {
  role: "ai" | "user";
  text: string;
  meta?: string;
}

const THREAD: Turn[] = [
  {
    role: "ai",
    text: "Photosynthesis converts light into chemical energy. Where in the plant cell do you think that conversion actually happens?",
    meta: "Remember",
  },
  {
    role: "user",
    text: "In the chloroplasts, I think.",
  },
  {
    role: "ai",
    text: "Right. Now, what would you expect to happen to a plant kept in complete darkness for a week, and why?",
    meta: "Analyze",
  },
  {
    role: "user",
    text: "It would weaken because it can't make glucose without light…",
  },
];

export function DemoPreview() {
  return (
    <section id="demo" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="font-heading text-3xl font-bold sm:text-4xl">
          See a session in action
        </h2>
        <p className="mt-3 text-[var(--text-secondary)]">
          A real adaptive dialogue that adjusts difficulty as you demonstrate
          understanding.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-2xl">
        <div className="glass rounded-2xl bg-glass-gradient p-5 shadow-glass sm:p-7">
          {/* window chrome */}
          <div className="mb-5 flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-400/70" />
            <span className="h-3 w-3 rounded-full bg-amber-400/70" />
            <span className="h-3 w-3 rounded-full bg-teal-400/70" />
            <span className="ml-3 text-xs text-[var(--text-muted)]">
              Biology · Cellular Energy
            </span>
          </div>

          <div className="space-y-4">
            {THREAD.map((turn, i) => (
              <div
                key={i}
                className={cn(
                  "flex",
                  turn.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    turn.role === "ai"
                      ? "rounded-tl-sm border border-[var(--border-subtle)] bg-bg-900/70 text-[var(--text-primary)]"
                      : "rounded-tr-sm bg-accent-500/90 text-white",
                  )}
                >
                  {turn.meta && (
                    <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-accent-400">
                      {turn.meta}
                    </span>
                  )}
                  {turn.text}
                </div>
              </div>
            ))}

            {/* typing indicator */}
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[var(--border-subtle)] bg-bg-900/70 px-4 py-3.5">
                <span className="typing-dot" />
                <span className="typing-dot [animation-delay:0.2s]" />
                <span className="typing-dot [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
