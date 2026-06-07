"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";

/**
 * Fixed bottom navigation bar shown only on viewports under 768px.
 */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--border-subtle)] px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Primary"
    >
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative flex flex-1 flex-col items-center gap-0.5 py-2"
            aria-current={active ? "page" : undefined}
          >
            <motion.span
              whileTap={{ scale: 0.85 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              className="relative grid place-items-center"
            >
              {active && (
                <motion.span
                  layoutId="mobile-active"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute -inset-2 rounded-full bg-accent-500/15 shadow-glow-sm"
                />
              )}
              <Icon
                className={cn(
                  "relative h-5 w-5",
                  active
                    ? "text-accent-400 drop-shadow-[0_0_6px_rgba(124,106,255,0.8)]"
                    : "text-[var(--text-muted)]",
                )}
              />
            </motion.span>
            <span
              className={cn(
                "text-[10px] font-medium",
                active ? "text-accent-400" : "text-[var(--text-muted)]",
              )}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
