import Link from "next/link";
import { Home, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="gradient-mesh" aria-hidden />
      <div className="absolute inset-0 bg-bg-950/60" aria-hidden />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Animated 404 graphic */}
        <div className="relative mb-8 flex items-center gap-3">
          <span className="gradient-text animate-gradient-pan font-heading text-8xl font-bold">
            4
          </span>
          <span className="relative grid h-24 w-24 place-items-center">
            <span className="absolute inset-0 animate-pulse-glow rounded-full bg-accent-500/30 blur-2xl" />
            <Compass className="relative h-20 w-20 animate-[spin_8s_linear_infinite] text-accent-400" />
          </span>
          <span className="gradient-text animate-gradient-pan font-heading text-8xl font-bold">
            4
          </span>
        </div>

        <h1 className="font-heading text-2xl font-bold">Lost in the knowledge graph</h1>
        <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
          This page wandered off the learning path. Let&apos;s get you back to
          familiar territory.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-semibold text-white shadow-glow transition-shadow hover:shadow-[0_0_28px_-2px_rgba(124,106,255,0.6)]"
        >
          <Home className="h-4 w-4" />
          Back to home
        </Link>
      </div>
    </div>
  );
}
