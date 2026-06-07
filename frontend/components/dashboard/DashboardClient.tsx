"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import useSWR from "swr";
import { useAuth } from "@/lib/clerkClient";
import {
  getDashboardStats,
  getKnowledgeGraph,
  getWeakConcepts,
  listSessions,
  type DashboardStats,
  type KnowledgeGraphData,
  type WeakConcept,
  type SessionListItem,
} from "@/lib/api";
import { MetricCards } from "./MetricCards";
import { RecentSessions } from "./RecentSessions";
import { WeakSpots } from "./WeakSpots";

// The D3 force graph is heavy and browser-only — load it lazily, no SSR.
const KnowledgeGraph = dynamic(
  () => import("./KnowledgeGraph").then((m) => m.KnowledgeGraph),
  {
    ssr: false,
    loading: () => (
      <div className="glass grid h-[440px] place-items-center rounded-2xl">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent-500/25 border-t-accent-500" />
      </div>
    ),
  },
);

export function DashboardClient() {
  const { getToken } = useAuth();
  const [selectedConcept, setSelectedConcept] = useState<string | null>(null);

  const { data, isLoading } = useSWR("dashboard", async () => {
    const token = await getToken();
    const [stats, graph, weak, sessions] = await Promise.all([
      getDashboardStats(token),
      getKnowledgeGraph(token),
      getWeakConcepts(token),
      listSessions(token, 5),
    ]);
    return { stats, graph, weak, sessions };
  });

  const stats: DashboardStats | null = data?.stats ?? null;
  const graph: KnowledgeGraphData = data?.graph ?? { nodes: [], edges: [] };
  const weak: WeakConcept[] = data?.weak ?? [];
  const sessions: SessionListItem[] = data?.sessions ?? [];

  const handleSelect = useCallback((id: string | null) => {
    setSelectedConcept(id);
  }, []);

  return (
    <div className="space-y-6">
      <MetricCards stats={stats} loading={isLoading} />

      <section>
        <h3 className="mb-3 font-heading text-lg font-semibold">Knowledge Graph</h3>
        <KnowledgeGraph
          data={graph}
          selected={selectedConcept}
          onSelect={handleSelect}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentSessions
          sessions={sessions}
          filterConcept={selectedConcept}
          onClearFilter={() => setSelectedConcept(null)}
        />
        <WeakSpots concepts={weak} />
      </div>
    </div>
  );
}
