"use client";

import { useMemo } from "react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  activeDates: string[];
  currentStreak: number;
  longestStreak: number;
  weeks?: number;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function StreakCalendar({
  activeDates,
  currentStreak,
  longestStreak,
  weeks = 5,
}: Props) {
  const columns = useMemo(() => {
    const active = new Set(activeDates);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const start = new Date(end);
    start.setDate(start.getDate() - (weeks * 7 - 1));

    const cols: { date: string; active: boolean; future: boolean }[][] = [];
    const cursor = new Date(start);
    for (let w = 0; w < weeks; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const key = isoDate(cursor);
        col.push({ date: key, active: active.has(key), future: cursor > today });
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push(col);
    }
    return cols;
  }, [activeDates, weeks]);

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold">Streak</h3>
        <div className="flex items-center gap-1.5 text-sm">
          <Flame className="h-4 w-4 text-amber-400" fill="currentColor" />
          <span className="font-semibold">{currentStreak}</span>
          <span className="text-[var(--text-muted)]">· best {longestStreak}</span>
        </div>
      </div>

      <div className="flex justify-center gap-1.5">
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-1.5">
            {col.map((cell) => (
              <span
                key={cell.date}
                title={cell.future ? cell.date : `${cell.date}${cell.active ? " · studied" : ""}`}
                className={cn(
                  "h-4 w-4 rounded-sm",
                  cell.future
                    ? "opacity-0"
                    : cell.active
                      ? "bg-amber-400"
                      : "bg-bg-800",
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
