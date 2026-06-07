"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

export function CtaSection() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-24 md:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-accent-500/30 px-6 py-16 text-center md:py-24">
          {/* dark gradient background */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-accent-500/25 via-bg-900 to-teal-400/15"
            aria-hidden
          />
          <div
            className="absolute -inset-10 -z-10 bg-accent-500/20 blur-3xl"
            aria-hidden
          />

          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-heading text-3xl font-bold leading-tight sm:text-5xl">
              Start closing your knowledge gaps today
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[var(--text-secondary)]">
              Upload your first document and experience learning that adapts to
              you. No credit card required.
            </p>
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="mt-9 inline-block"
            >
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 rounded-xl bg-accent-500 px-8 py-4 text-base font-semibold text-white shadow-glow transition-shadow hover:shadow-[0_0_32px_-2px_rgba(124,106,255,0.7)]"
              >
                Get Started
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
