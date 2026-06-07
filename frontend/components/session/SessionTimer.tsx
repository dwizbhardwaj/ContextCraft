"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";

function format(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

/** Counts up from mount, formatted MM:SS. Stops when `running` is false. */
export function SessionTimer({ running = true }: { running?: boolean }) {
  const [seconds, setSeconds] = useState(0);
  const start = useRef(Date.now());

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds(Math.floor((Date.now() - start.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-sm font-medium tabular-nums text-[var(--text-secondary)]">
      <Clock className="h-4 w-4" />
      {format(seconds)}
    </span>
  );
}
