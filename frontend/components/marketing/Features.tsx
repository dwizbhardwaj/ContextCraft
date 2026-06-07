"use client";

import {
  MessagesSquare,
  Network,
  Layers,
  LineChart,
  FileUp,
  Flame,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "./Reveal";

interface Feature {
  icon: LucideIcon;
  title: string;
  body: string;
  accent: string;
}

const FEATURES: Feature[] = [
  {
    icon: MessagesSquare,
    title: "Socratic Dialogue",
    body: "Learn through guided questions, never spoon-fed answers. The AI draws understanding out of you.",
    accent: "text-accent-400",
  },
  {
    icon: Network,
    title: "Knowledge Graph",
    body: "Watch concepts connect in an interactive map that reveals how everything you learn fits together.",
    accent: "text-teal-400",
  },
  {
    icon: Layers,
    title: "Bloom's Taxonomy Levels",
    body: "Questions climb from Remember to Create, so you build genuine, layered mastery of each topic.",
    accent: "text-accent-400",
  },
  {
    icon: LineChart,
    title: "Progress Tracking",
    body: "Per-concept mastery scores and history charts show exactly how far you've come over time.",
    accent: "text-teal-400",
  },
  {
    icon: FileUp,
    title: "Multi-format Upload",
    body: "Bring a PDF, plain text, or any URL. We turn your material into an adaptive learning source.",
    accent: "text-accent-400",
  },
  {
    icon: Flame,
    title: "Streak & Gamification",
    body: "Daily streaks and achievement badges keep you coming back and building a lasting study habit.",
    accent: "text-amber-400",
  },
];

export function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="font-heading text-3xl font-bold sm:text-4xl">
          Everything you need to truly learn
        </h2>
        <p className="mt-3 text-[var(--text-secondary)]">
          A complete adaptive learning toolkit, built around how understanding
          actually works.
        </p>
      </Reveal>

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <Reveal key={feature.title} delay={(i % 3) * 0.1}>
              <div className="glass group h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent-500/40 hover:shadow-glow-sm">
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-white/5 ring-1 ring-[var(--border-subtle)] transition-colors group-hover:ring-accent-500/40">
                  <Icon className={`h-6 w-6 ${feature.accent}`} />
                </div>
                <h3 className="font-heading text-lg font-semibold">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {feature.body}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
