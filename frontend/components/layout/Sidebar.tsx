"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { UserAvatar } from "./UserAvatar";
import { StreakWidget } from "@/components/gamification/StreakWidget";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

/**
 * Glassmorphism desktop sidebar with collapsible width, animated active
 * indicator, and a Clerk user avatar pinned to the bottom.
 */
export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? "4.5rem" : "16rem" }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className={cn(
        "glass fixed inset-y-0 left-0 z-40 hidden flex-col md:flex",
        "border-r border-[var(--border-subtle)]",
      )}
    >
      {/* Header */}
      <div className="flex h-topbar items-center justify-between px-3">
        <Logo collapsed={collapsed} />
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5",
                "text-sm font-medium transition-colors duration-200",
                active
                  ? "text-white"
                  : "text-[var(--text-secondary)] hover:text-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-accent-500/15 shadow-glow ring-1 ring-accent-500/30"
                />
              )}
              <motion.span
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="relative z-10 shrink-0"
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active && "text-accent-400 drop-shadow-[0_0_6px_rgba(124,106,255,0.8)]",
                  )}
                />
              </motion.span>

              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="relative z-10 overflow-hidden whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Footer: collapse toggle + user avatar */}
      <div className="space-y-2 border-t border-[var(--border-subtle)] p-2">
        <StreakWidget collapsed={collapsed} />
        <button
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm",
            "text-[var(--text-muted)] transition-colors hover:bg-white/5 hover:text-white",
            collapsed && "justify-center",
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-5 w-5" />
          ) : (
            <>
              <PanelLeftClose className="h-5 w-5" />
              <span>Collapse</span>
            </>
          )}
        </button>
        <UserAvatar collapsed={collapsed} />
      </div>
    </motion.aside>
  );
}
