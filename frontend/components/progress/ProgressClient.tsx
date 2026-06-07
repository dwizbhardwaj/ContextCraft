"use client";

import { useState } from "react";
import useSWR from "swr";
import { useAuth } from "@/lib/clerkClient";
import {
  getScoreOverTime,
  getBloomRadar,
  getProgressByDocument,
  getHeatmap,
  getStreakInfo,
  type ScoreRange,
  type StreakInfo,
} from "@/lib/api";
import { ScoreOverTimeChart } from "./ScoreOverTimeChart";
import { BloomRadarChart } from "./BloomRadarChart";
import { ByDocumentChart } from "./ByDocumentChart";
import { HeatmapCalendar } from "./HeatmapCalendar";
import { StreakHistory } from "./StreakHistory";

export function ProgressClient() {
  const { getToken } = useAuth();
  const [range, setRange] = useState<ScoreRange>("all");

  // Range-independent data.
  const { data: base } = useSWR("progress-base", async () => {
    const token = await getToken();
    const [bloom, byDoc, heatmap, streak] = await Promise.all([
      getBloomRadar(token),
      getProgressByDocument(token),
      getHeatmap(token, 12),
      getStreakInfo(token),
    ]);
    return { bloom, byDoc, heatmap, streak };
  });

  // Score series, re-fetched (and cached) per range via stale-while-revalidate.
  const { data: scores } = useSWR(["progress-scores", range], async () => {
    const token = await getToken();
    return getScoreOverTime(token, range);
  });

  const streak: StreakInfo = base?.streak ?? { currentStreak: 0, longestStreak: 0 };

  return (
    <div className="space-y-6">
      <ScoreOverTimeChart
        data={scores ?? []}
        range={range}
        onRangeChange={setRange}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <BloomRadarChart data={base?.bloom ?? []} />
        <ByDocumentChart data={base?.byDoc ?? []} />
      </div>

      <HeatmapCalendar days={base?.heatmap ?? []} weeks={12} />

      <StreakHistory
        current={streak.currentStreak}
        longest={streak.longestStreak}
      />
    </div>
  );
}
