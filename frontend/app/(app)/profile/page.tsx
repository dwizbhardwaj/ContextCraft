import { PageWrapper } from "@/components/layout/PageWrapper";
import { ProfileClient } from "@/components/gamification/ProfileClient";

export const metadata = {
  title: "Profile · ContextCraft",
};

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <PageWrapper>
      <section className="mb-6 space-y-1">
        <h2 className="font-heading text-2xl font-bold md:text-3xl">Your Profile</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Track your XP, level, streak, and the badges you&apos;ve earned.
        </p>
      </section>
      <ProfileClient />
    </PageWrapper>
  );
}
