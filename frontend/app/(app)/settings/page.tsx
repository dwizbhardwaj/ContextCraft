import { PageWrapper } from "@/components/layout/PageWrapper";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <PageWrapper>
      <h2 className="font-heading text-2xl font-bold">Settings</h2>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Account and preferences will appear here.
      </p>
    </PageWrapper>
  );
}
