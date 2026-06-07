"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCw, Bug } from "lucide-react";

const ISSUE_URL =
  process.env.NEXT_PUBLIC_ISSUE_URL ??
  "https://github.com/contextcraft/contextcraft/issues/new";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Report to Sentry if configured.
    import("@sentry/nextjs")
      .then((Sentry) => Sentry.captureException(error))
      .catch(() => {});
  }, [error]);

  const reportHref = `${ISSUE_URL}?title=${encodeURIComponent(
    "App error" + (error.digest ? ` (${error.digest})` : ""),
  )}`;

  return (
    <div className="relative grid min-h-[70vh] place-items-center overflow-hidden px-4">
      <div className="gradient-mesh" aria-hidden />
      <div className="absolute inset-0 bg-bg-950/60" aria-hidden />
      <div className="glass relative z-10 max-w-md rounded-2xl bg-glass-gradient p-8 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-coral-400/15 text-coral-400">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="font-heading text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          An unexpected error occurred. You can try again, or report the issue so
          we can fix it.
        </p>
        {error.digest && (
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow-sm transition-shadow hover:shadow-glow"
          >
            <RotateCw className="h-4 w-4" />
            Try again
          </button>
          <a
            href={reportHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5"
          >
            <Bug className="h-4 w-4" />
            Report Issue
          </a>
        </div>
      </div>
    </div>
  );
}
