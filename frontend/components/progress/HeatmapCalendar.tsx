"use client";

import { useMemo } from "react";
import type { HeatmapDay } from "@/lib/api";

interface Props {
  days: HeatmapDay[];
  weeks?: number;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function intensity(minutes: number): string {
  if (minutes <= 0) return "bg-bg-800";
  if (minutes < 15) return "bg-accent-500/25";
  if (minutes < 30) return "bg-accent-500/45";
  if (minutes < 60) return "bg-accent-500/70";
  return "bg-accent-500";
}

export function HeatmapCalendar({ days, weeks = 12 }: Props) {
  const { columns } = useMemo(() => {
    const map = new Map(days.map((d) => [d.date, d]));

    // End on today; start aligned to the most recent Sunday going back `weeks`.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    // Move end to the end of the current week (Saturday) for a full grid.
    end.setDate(end.getDate() + (6 - end.getDay()));
    const start = new Date(end);
    start.setDate(start.getDate() - (weeks * 7 - 1));

    const cols: { date: string; minutes: number; sessions: number; future: boolean }[][] = [];
    const cursor = new Date(start);
    for (let w = 0; w < weeks; w++) {
      const col: { date: string; minutes: number; sessions: number; future: boolean }[] = [];
      for (let d = 0; d < 7; d++) {
        const key = isoDate(cursor);
        const entry = map.get(key);
        col.push({
          date: key,
          minutes: entry?.minutes ?? 0,
          sessions: entry?.sessions ?? 0,
          future: cursor > today,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push(col);
    }
    return { columns: cols };
  }, [days, weeks]);

  const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""];

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold">Study Activity</h3>
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
          <span>Less</span>
          <span className="h-3 w-3 rounded-sm bg-bg-800" />
          <span className="h-3 w-3 rounded-sm bg-accent-500/25" />
          <span className="h-3 w-3 rounded-sm bg-accent-500/45" />
          <span className="h-3 w-3 rounded-sm bg-accent-500/70" />
          <span className="h-3 w-3 rounded-sm bg-accent-500" />
          <span>More</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {/* Day-of-week labels */}
        <div className="mt-0 flex flex-col gap-1 pr-1 text-[9px] text-[var(--text-muted)]">
          {dayLabels.map((l, i) => (
            <span key={i} className="h-3 leading-3">
              {l}
            </span>
          ))}
        </div>

        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-1">
            {col.map((cell) => (
              <span
                key={cell.date}
                title={
                  cell.future
                    ? cell.date
                    : `${cell.date} · ${cell.minutes} min · ${cell.sessions} session${cell.sessions === 1 ? "" : "s"}`
                }
                className={`h-3 w-3 rounded-sm ${cell.future ? "opacity-0" : intensity(cell.minutes)}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
