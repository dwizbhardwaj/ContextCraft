"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy, Sparkles, Flame, Award } from "lucide-react";

export type ToastKind = "achievement" | "levelup" | "streak" | "milestone";

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
}

const ICON = {
  achievement: Trophy,
  levelup: Sparkles,
  streak: Flame,
  milestone: Award,
};

const ACCENT = {
  achievement: "text-amber-400",
  levelup: "text-accent-400",
  streak: "text-coral-400",
  milestone: "text-teal-400",
};

/** Self-contained toast manager + viewport. */
export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const push = useCallback((toast: Omit<Toast, "id">) => {
    const id = ++counter.current;
    setToasts((t) => [...t, { ...toast, id }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 4500);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  return { toasts, push, dismiss };
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-80 flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICON[toast.kind];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={() => onDismiss(toast.id)}
              className="glass pointer-events-auto flex cursor-pointer items-start gap-3 rounded-xl bg-glass-gradient p-4 shadow-glass"
            >
              <span className={`mt-0.5 ${ACCENT[toast.kind]}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm font-semibold">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {toast.description}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
