"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Bell, Flame } from "lucide-react";
import { PAGE_TITLES } from "@/lib/nav";

interface TopBarProps {
  /** Current streak count shown in the flame badge. */
  streak?: number;
  /** Number of unread notifications shown on the bell. */
  notifications?: number;
}

function resolveTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const match = Object.keys(PAGE_TITLES).find(
    (key) => key !== "/" && pathname.startsWith(key),
  );
  return match ? PAGE_TITLES[match] : "ContextCraft";
}

/**
 * Sticky top bar showing the current page title plus quick actions: search,
 * a streak counter badge, and a notification bell.
 */
export function TopBar({ streak = 0, notifications = 0 }: TopBarProps) {
  const pathname = usePathname();
  const title = resolveTitle(pathname);

  return (
    <header className="glass sticky top-0 z-30 flex h-topbar items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 md:px-6">
      <motion.h1
        key={title}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="truncate font-heading text-lg font-semibold md:text-xl"
      >
        {title}
      </motion.h1>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Search"
          className="grid h-10 w-10 place-items-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-white/5 hover:text-white"
        >
          <Search className="h-5 w-5" />
        </motion.button>

        {/* Streak badge */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5"
          title={`${streak}-day streak`}
        >
          <motion.span
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Flame className="h-4 w-4 text-amber-400" fill="currentColor" />
          </motion.span>
          <span className="text-sm font-semibold text-amber-400">{streak}</span>
        </motion.div>

        {/* Notification bell */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label={`Notifications${notifications ? `, ${notifications} unread` : ""}`}
          className="relative grid h-10 w-10 place-items-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-white/5 hover:text-white"
        >
          <Bell className="h-5 w-5" />
          {notifications > 0 && (
            <span className="absolute right-2 top-2 grid h-4 min-w-4 place-items-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white shadow-glow-sm">
              {notifications > 9 ? "9+" : notifications}
            </span>
          )}
        </motion.button>
      </div>
    </header>
  );
}
