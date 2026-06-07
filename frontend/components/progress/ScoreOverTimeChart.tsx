"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import type { ScorePoint, ScoreRange } from "@/lib/api";

const RANGES: { key: ScoreRange; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "all", label: "All time" },
];

interface Props {
  data: ScorePoint[];
  range: ScoreRange;
  onRangeChange: (r: ScoreRange) => void;
}

export function ScoreOverTimeChart({ data, range, onRangeChange }: Props) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold">Score Over Time</h3>
        <div className="flex gap-1 rounded-lg bg-bg-900/60 p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => onRangeChange(r.key)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                range === r.key
                  ? "bg-accent-500/20 text-accent-400"
                  : "text-[var(--text-muted)] hover:text-white",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="grid h-64 place-items-center text-sm text-[var(--text-muted)]">
          No sessions in this range yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c6aff" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#7c6aff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="label"
              tick={{ fill: "#6b6b80", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: "#6b6b80", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#161625",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 12,
                fontSize: 12,
              }}
              labelStyle={{ color: "#a1a1b5" }}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#7c6aff"
              strokeWidth={2.5}
              fill="url(#scoreFill)"
              dot={{ r: 3, fill: "#a78bfa" }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
