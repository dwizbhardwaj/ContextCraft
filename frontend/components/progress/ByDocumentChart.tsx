"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DocumentProgress } from "@/lib/api";

export function ByDocumentChart({ data }: { data: DocumentProgress[] }) {
  // Truncate long titles for the axis.
  const chartData = data.map((d) => ({
    name: d.documentTitle.length > 18 ? d.documentTitle.slice(0, 17) + "…" : d.documentTitle,
    Sessions: d.sessions,
    "Avg Score": Math.round(d.avgScore),
  }));

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-4 font-heading text-lg font-semibold">
        Learning by Document
      </h3>

      {chartData.length === 0 ? (
        <p className="grid h-64 place-items-center text-sm text-[var(--text-muted)]">
          No document activity yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="name"
              tick={{ fill: "#6b6b80", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: "#6b6b80", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              contentStyle={{
                background: "#161625",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Sessions" fill="#7c6aff" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Avg Score" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
