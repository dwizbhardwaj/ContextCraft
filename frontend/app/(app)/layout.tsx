import { AppShell } from "@/components/layout/AppShell";
import { GamificationProvider } from "@/components/gamification/GamificationProvider";

/**
 * Layout for the authenticated application surface. Wraps pages in the
 * AppShell (sidebar, top bar, mobile nav). The public marketing route group
 * deliberately renders without this shell.
 */
export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GamificationProvider>
      <AppShell>{children}</AppShell>
    </GamificationProvider>
  );
}
