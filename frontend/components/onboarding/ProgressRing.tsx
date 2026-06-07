"use client";

import { motion } from "framer-motion";

interface ProgressRingProps {
  /** 0–1 fraction of the ring to fill. */
  progress: number;
  /** Center label (e.g. "30"). */
  value: string | number;
  /** Small caption under the value. */
  caption?: string;
  size?: number;
  stroke?: number;
}

/**
 * Animated circular progress ring with a gradient stroke.
 */
export function ProgressRing({
  progress,
  value,
  caption,
  size = 180,
  stroke = 12,
}: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const offset = circumference * (1 - clamped);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c6aff" />
            <stop offset="50%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>

        {/* track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />

        {/* progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ring-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>

      <div className="absolute flex flex-col items-center">
        <motion.span
          key={String(value)}
          initial={{ opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="font-heading text-4xl font-bold gradient-text"
        >
          {value}
        </motion.span>
        {caption && (
          <span className="text-xs text-[var(--text-muted)]">{caption}</span>
        )}
      </div>
    </div>
  );
}
