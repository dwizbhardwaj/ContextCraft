"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

interface UserAvatarProps {
  collapsed?: boolean;
}

/**
 * Renders the Clerk UserButton when Clerk is configured. Falls back to a
 * static placeholder avatar during local development without Clerk keys so
 * the layout always renders.
 */
export function UserAvatar({ collapsed = false }: UserAvatarProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        "glass flex items-center gap-3 rounded-lg p-2",
        collapsed && "justify-center",
      )}
    >
      {CLERK_KEY ? (
        <ClerkAvatar />
      ) : (
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-gradient text-sm font-semibold text-white">
          CC
        </div>
      )}

      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium text-[var(--text-primary)]">
            {CLERK_KEY ? "Your account" : "Guest learner"}
          </p>
          <p className="truncate text-xs text-[var(--text-muted)]">
            Manage profile
          </p>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Isolated so the @clerk/nextjs import only resolves when a key is present.
 */
function ClerkAvatar() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { UserButton } = require("@clerk/nextjs");
  return (
    <UserButton
      appearance={{
        elements: {
          avatarBox: "h-9 w-9 ring-2 ring-accent-500/40",
        },
      }}
      afterSignOutUrl="/"
    />
  );
}
