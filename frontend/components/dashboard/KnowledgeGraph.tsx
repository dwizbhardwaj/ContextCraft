"use client";

import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { Network } from "lucide-react";
import type { KnowledgeGraphData, GraphNode } from "@/lib/api";

interface SimNode extends GraphNode, d3.SimulationNodeDatum {}
interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  weight: number;
}

interface KnowledgeGraphProps {
  data: KnowledgeGraphData;
  selected: string | null;
  onSelect: (conceptId: string | null) => void;
}

const HEIGHT = 440;

function colorFor(bloom: number): string {
  if (bloom >= 5) return "#7c6aff"; // high — purple
  if (bloom >= 3) return "#2dd4bf"; // mid — teal
  return "#fb7185"; // low — coral
}

function radiusFor(score: number): number {
  return 7 + (Math.max(0, Math.min(100, score)) / 100) * 18;
}

export function KnowledgeGraph({ data, selected, onSelect }: KnowledgeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeSelRef = useRef<d3.Selection<any, SimNode, any, any> | null>(null);
  const linkSelRef = useRef<d3.Selection<any, SimLink, any, any> | null>(null);
  const [tooltip, setTooltip] = useState<
    { x: number; y: number; label: string; score: number } | null
  >(null);

  useEffect(() => {
    if (!data.nodes.length || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 600;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const nodes: SimNode[] = data.nodes.map((n) => ({ ...n }));
    const links: SimLink[] = data.edges.map((e) => ({
      source: e.source,
      target: e.target,
      weight: e.weight,
    }));

    const root = svg.append("g");

    // Zoom + pan
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 4])
      .on("zoom", (event) => root.attr("transform", event.transform));
    svg.call(zoom as any);

    const link = root
      .append("g")
      .attr("stroke", "rgba(255,255,255,0.12)")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", (d) => Math.min(4, 1 + d.weight));

    const node = root
      .append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d) => radiusFor(d.score))
      .attr("fill", (d) => colorFor(d.bloomLevel))
      .attr("stroke", "rgba(255,255,255,0.25)")
      .attr("stroke-width", 1.5)
      .style("cursor", "pointer")
      .on("mouseover", (event, d) => {
        const [x, y] = d3.pointer(event, containerRef.current);
        setTooltip({ x, y, label: d.label, score: Math.round(d.score) });
      })
      .on("mousemove", (event, d) => {
        const [x, y] = d3.pointer(event, containerRef.current);
        setTooltip({ x, y, label: d.label, score: Math.round(d.score) });
      })
      .on("mouseout", () => setTooltip(null))
      .on("click", (_event, d) => {
        onSelect(selected === d.id ? null : d.id);
      });

    const labels = root
      .append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d) => d.label)
      .attr("font-size", 10)
      .attr("fill", "rgba(244,244,248,0.7)")
      .attr("text-anchor", "middle")
      .attr("dy", (d) => radiusFor(d.score) + 12)
      .style("pointer-events", "none");

    nodeSelRef.current = node;
    linkSelRef.current = link;

    const simulation = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        "link",
        d3
          .forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(90)
          .strength((d) => Math.min(1, 0.2 + d.weight * 0.1)),
      )
      .force("charge", d3.forceManyBody().strength(-220))
      .force("center", d3.forceCenter(width / 2, HEIGHT / 2))
      .force(
        "collide",
        d3.forceCollide<SimNode>().radius((d) => radiusFor(d.score) + 6),
      )
      .on("tick", () => {
        link
          .attr("x1", (d) => (d.source as SimNode).x!)
          .attr("y1", (d) => (d.source as SimNode).y!)
          .attr("x2", (d) => (d.target as SimNode).x!)
          .attr("y2", (d) => (d.target as SimNode).y!);
        node.attr("cx", (d) => d.x!).attr("cy", (d) => d.y!);
        labels.attr("x", (d) => d.x!).attr("y", (d) => d.y!);
      });

    const drag = d3
      .drag<SVGCircleElement, SimNode>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });
    node.call(drag as any);

    return () => {
      simulation.stop();
    };
  }, [data, onSelect, selected]);

  // Highlight selection without rebuilding the simulation.
  useEffect(() => {
    nodeSelRef.current?.attr("opacity", (d) =>
      !selected || d.id === selected ? 1 : 0.25,
    );
    linkSelRef.current?.attr("opacity", (d) => {
      if (!selected) return 1;
      const s = (d.source as SimNode).id ?? d.source;
      const t = (d.target as SimNode).id ?? d.target;
      return s === selected || t === selected ? 0.9 : 0.08;
    });
  }, [selected]);

  if (!data.nodes.length) {
    return (
      <div className="glass flex h-[440px] flex-col items-center justify-center rounded-2xl text-center">
        <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-accent-500/15 text-accent-400">
          <Network className="h-7 w-7" />
        </div>
        <p className="font-heading font-semibold">Your knowledge graph is empty</p>
        <p className="mt-1 max-w-xs text-sm text-[var(--text-secondary)]">
          Complete a learning session and concepts will appear here, connected by
          how they show up together.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="glass relative overflow-hidden rounded-2xl">
      <svg ref={svgRef} width="100%" height={HEIGHT} className="block" />

      {/* Legend */}
      <div className="absolute right-3 top-3 rounded-xl bg-bg-900/80 p-3 text-xs backdrop-blur">
        <p className="mb-2 font-semibold text-[var(--text-secondary)]">Mastery</p>
        {[
          { c: "#7c6aff", label: "High (Bloom 5–6)" },
          { c: "#2dd4bf", label: "Mid (Bloom 3–4)" },
          { c: "#fb7185", label: "Low (Bloom 1–2)" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-2 py-0.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.c }} />
            <span className="text-[var(--text-muted)]">{l.label}</span>
          </div>
        ))}
        <p className="mt-2 text-[10px] text-[var(--text-muted)]">
          Node size = score · drag to rearrange
        </p>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg bg-bg-800 px-2.5 py-1.5 text-xs shadow-glass ring-1 ring-[var(--border-strong)]"
          style={{ left: tooltip.x + 12, top: tooltip.y + 12 }}
        >
          <span className="font-medium text-[var(--text-primary)]">{tooltip.label}</span>
          <span className="ml-2 text-accent-400">{tooltip.score}%</span>
        </div>
      )}
    </div>
  );
}
