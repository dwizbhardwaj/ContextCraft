"use client";

import { AnimatePresence, motion } from "framer-motion";

export interface XpFloat {
  id: number;
  amount: number;
}

/** Floating "+XP" text that rises and fades, bottom-right of the screen. */
export function XpFloatLayer({ floats }: { floats: XpFloat[] }) {
  return (
    <div className="pointer-events-none fixed bottom-28 right-8 z-[55] flex flex-col items-end gap-2">
      <AnimatePresence>
        {floats.map((f) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: -30, scale: 1 }}
            exit={{ opacity: 0, y: -70 }}
            transition={{ duration: 1.6, ease: "easeOut" }}
            className="rounded-full bg-accent-gradient px-3 py-1.5 font-heading text-sm font-bold text-white shadow-glow"
          >
            +{f.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
