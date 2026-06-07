import { PageWrapper } from "@/components/layout/PageWrapper";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const metadata = {
  title: "Dashboard · ContextCraft",
};

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return (
    <PageWrapper>
      <section className="mb-6 space-y-1">
        <h2 className="font-heading text-2xl font-bold md:text-3xl">
          Your learning at a glance
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Track mastery, explore your knowledge graph, and jump back in where it
          matters most.
        </p>
      </section>
      <DashboardClient />
    </PageWrapper>
  );
}
