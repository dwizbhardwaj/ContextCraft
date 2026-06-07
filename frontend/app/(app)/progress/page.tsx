import { PageWrapper } from "@/components/layout/PageWrapper";
import { ProgressClient } from "@/components/progress/ProgressClient";
import { ReportGenerator } from "@/components/progress/ReportGenerator";

export const metadata = {
  title: "Progress · ContextCraft",
};

export const dynamic = "force-dynamic";

export default function ProgressPage() {
  return (
    <PageWrapper>
      <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-heading text-2xl font-bold md:text-3xl">Progress</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Visualize how your understanding is growing over time.
          </p>
        </div>
        <ReportGenerator />
      </section>
      <ProgressClient />
    </PageWrapper>
  );
}
