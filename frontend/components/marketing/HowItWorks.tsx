"use client";

import { BookOpen, BrainCircuit, MessagesSquare } from "lucide-react";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    icon: BookOpen,
    title: "Upload your material",
    body: "Drop in a PDF, paste text, or share a URL. We chunk and embed it into a searchable knowledge base.",
  },
  {
    icon: BrainCircuit,
    title: "AI finds your gaps",
    body: "ContextCraft probes your understanding and maps exactly which concepts need work on your knowledge graph.",
  },
  {
    icon: MessagesSquare,
    title: "Master it through dialogue",
    body: "Learn by answering adaptive Socratic questions that climb Bloom's Taxonomy as your mastery grows.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="font-heading text-3xl font-bold sm:text-4xl">
          How it works
        </h2>
        <p className="mt-3 text-[var(--text-secondary)]">
          Three steps from raw material to real understanding.
        </p>
      </Reveal>

      <div className="relative mt-16 grid gap-6 md:grid-cols-3">
        {/* connecting line */}
        <div
          className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-accent-500/40 to-transparent md:block"
          aria-hidden
        />
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <Reveal key={step.title} delay={i * 0.12}>
              <div className="group relative h-full rounded-2xl border border-[var(--border-subtle)] bg-bg-900/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent-500/40 hover:shadow-glow">
                <div className="relative mb-5 grid h-14 w-14 place-items-center rounded-xl bg-accent-gradient shadow-glow-sm transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-7 w-7 text-white" />
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-bg-800 text-xs font-bold text-accent-400 ring-1 ring-accent-500/40">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {step.body}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
