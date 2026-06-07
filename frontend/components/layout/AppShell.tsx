"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { MobileNav } from "./MobileNav";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Top-level client shell that owns the sidebar collapse state and offsets the
 * main content area to match the sidebar width on desktop. The margin is
 * animated with a CSS transition (responsive classes) to avoid SSR/runtime
 * mismatches from reading window dimensions during render.
 */
export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[margin] duration-300 ease-out",
          // No offset on mobile (sidebar is hidden); offset on md+.
          collapsed ? "md:ml-sidebar-collapsed" : "md:ml-sidebar",
        )}
      >
        {/* TODO: wire streak + notifications to live data once the API exists. */}
        <TopBar streak={0} notifications={0} />
        {children}
      </div>

      <MobileNav />
    </div>
  );
}
