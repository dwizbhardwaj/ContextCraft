"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { BloomRadarPoint } from "@/lib/api";

export function BloomRadarChart({ data }: { data: BloomRadarPoint[] }) {
  const hasData = data.some((d) => d.value > 0);

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-1 font-heading text-lg font-semibold">
        Bloom&apos;s Taxonomy Radar
      </h3>
      <p className="mb-4 text-xs text-[var(--text-muted)]">
        Where your thinking happens — from recall to creation.
      </p>

      {!hasData ? (
        <p className="grid h-64 place-items-center text-sm text-[var(--text-muted)]">
          Complete a session to map your thinking levels.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={data} outerRadius="70%">
            <PolarGrid stroke="rgba(255,255,255,0.12)" />
            <PolarAngleAxis
              dataKey="level"
              tick={{ fill: "#a1a1b5", fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                background: "#161625",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Radar
              name="Questions"
              dataKey="value"
              stroke="#2dd4bf"
              fill="#2dd4bf"
              fillOpacity={0.35}
            />
          </RadarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
