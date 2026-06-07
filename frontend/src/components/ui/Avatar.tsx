"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps {
  /** Image URL. Falls back to initials if absent or it fails to load. */
  src?: string | null;
  /** Full name used to derive initials and as the alt text. */
  name?: string;
  size?: AvatarSize;
  className?: string;
  /** When true, renders the Clerk UserButton if Clerk is configured. */
  useClerk?: boolean;
}

const SIZE: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

function initials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * User avatar with initials fallback. When `useClerk` is set and Clerk is
 * configured, renders Clerk's interactive UserButton instead.
 */
export function Avatar({
  src,
  name,
  size = "md",
  className,
  useClerk = false,
}: AvatarProps) {
  const [errored, setErrored] = useState(false);

  if (useClerk && CLERK_KEY) {
    return <ClerkUserButton />;
  }

  const showImage = src && !errored;

  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full",
        "bg-accent-gradient font-semibold text-white ring-2 ring-accent-500/30",
        SIZE[size],
        className,
      )}
      title={name}
    >
      {showImage ? (
        <Image
          src={src}
          alt={name ?? "User avatar"}
          fill
          sizes="64px"
          onError={() => setErrored(true)}
          // External avatar hosts vary; skip the optimizer to avoid host config.
          unoptimized
          className="object-cover"
        />
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
    </span>
  );
}

/** Isolated so @clerk/nextjs only resolves when a key is present. */
function ClerkUserButton() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { UserButton } = require("@clerk/nextjs");
  return (
    <UserButton
      afterSignOutUrl="/"
      appearance={{ elements: { avatarBox: "h-10 w-10 ring-2 ring-accent-500/40" } }}
    />
  );
}
