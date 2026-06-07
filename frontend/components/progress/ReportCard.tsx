"use client";

import { forwardRef } from "react";
import { Sparkles, Flame, Trophy, Brain } from "lucide-react";
import type { ReportPayload } from "@/lib/api";

interface ReportCardProps {
  payload: ReportPayload;
  date?: string;
}

/**
 * The shareable summary card. Rendered for both the in-app preview and the
 * public /share page, and captured to PNG via html2canvas.
 */
export const ReportCard = forwardRef<HTMLDivElement, ReportCardProps>(
  ({ payload, date }, ref) => {
    const stamp = date
      ? new Date(date).toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "";

    return (
      <div
        ref={ref}
        className="relative w-[420px] max-w-full overflow-hidden rounded-3xl p-8"
        style={{
          background:
            "linear-gradient(135deg, #161625 0%, #0f0f1a 60%, #0a0a14 100%)",
          border: "1px solid rgba(124,106,255,0.3)",
        }}
      >
        <div
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: "rgba(124,106,255,0.35)" }}
        />

        <div className="relative">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-gradient">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <span className="font-heading text-lg font-bold gradient-text">
              ContextCraft
            </span>
          </div>

          <p className="mt-6 text-sm text-[var(--text-muted)]">Learning report for</p>
          <h2 className="font-heading text-2xl font-bold text-white">
            {payload.displayName}
          </h2>
          {payload.dateRange && (
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {payload.dateRange}
            </p>
          )}

          {payload.topConcept && (
            <div className="mt-6 rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                Top concept mastered
              </p>
              <p className="mt-1 font-heading text-lg font-semibold text-accent-400">
                {payload.topConcept}{" "}
                <span className="text-sm text-[var(--text-secondary)]">
                  · {Math.round(payload.topConceptScore)}%
                </span>
              </p>
            </div>
          )}

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <Stat icon={<Flame className="h-4 w-4" />} value={`${payload.currentStreak}d`} label="Streak" color="text-amber-400" />
            <Stat icon={<Trophy className="h-4 w-4" />} value={`${Math.round(payload.avgScore)}%`} label="Avg score" color="text-accent-400" />
            <Stat icon={<Brain className="h-4 w-4" />} value={`${payload.conceptsMastered}`} label="Mastered" color="text-green-400" />
          </div>

          <p className="mt-6 text-center text-[10px] text-[var(--text-muted)]">
            {payload.totalSessions} sessions{stamp ? ` · Generated ${stamp}` : ""}
          </p>
        </div>
      </div>
    );
  },
);
ReportCard.displayName = "ReportCard";

function Stat({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <span className={`mx-auto mb-1 grid h-7 w-7 place-items-center rounded-lg bg-white/5 ${color}`}>
        {icon}
      </span>
      <p className="font-heading text-lg font-bold text-white">{value}</p>
      <p className="text-[10px] text-[var(--text-muted)]">{label}</p>
    </div>
  );
}
