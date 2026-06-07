"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";

/**
 * Full-height hero with a CSS-only animated gradient mesh, gradient headline,
 * dual CTAs, and a decorative floating question mockup.
 */
export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-16">
      {/* Animated gradient mesh background (CSS only) */}
      <div className="gradient-mesh" aria-hidden />
      <div
        className="absolute inset-0 bg-bg-950/40"
        aria-hidden
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 md:px-8 lg:grid-cols-2">
        {/* Copy */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-medium text-accent-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-powered adaptive learning
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-heading text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Learn Anything.
            <br />
            <span className="gradient-text animate-gradient-pan">
              Fill Every Gap.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-6 max-w-xl text-base text-[var(--text-secondary)] sm:text-lg"
          >
            Upload any document and ContextCraft builds a personalized learning
            path. Our AI uncovers your knowledge gaps and guides you through
            Socratic dialogue, adapting to exactly how you think.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/dashboard"
                className="group flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 font-semibold text-white shadow-glow transition-shadow hover:shadow-[0_0_28px_-2px_rgba(124,106,255,0.6)]"
              >
                Start Learning Free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <a
                href="#how-it-works"
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-white/5"
              >
                <PlayCircle className="h-4 w-4" />
                See How It Works
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* Floating decorative mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative hidden lg:block"
          aria-hidden
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="glass relative rounded-2xl bg-glass-gradient p-6 shadow-glass"
          >
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-gradient text-xs font-bold text-white">
                AI
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Socratic session · Analyze level
              </span>
            </div>
            <p className="font-heading text-lg font-medium leading-relaxed">
              You said cells use mitochondria for energy. So what do you think
              would happen to a cell if its mitochondria suddenly stopped
              working?
            </p>
            <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-bg-900/60 p-3 text-sm text-[var(--text-secondary)]">
              It would run out of ATP and couldn&apos;t power its processes…
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-teal-400">
              <span className="h-2 w-2 animate-pulse-glow rounded-full bg-teal-400" />
              Mastery rising · Understand → Analyze
            </div>
          </motion.div>

          {/* Glow orb behind card */}
          <div className="absolute -inset-6 -z-10 rounded-full bg-accent-500/20 blur-3xl" />
        </motion.div>
      </div>
    </section>
  );
}
