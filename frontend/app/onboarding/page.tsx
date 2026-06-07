import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const metadata = {
  title: "Get started · ContextCraft",
};

// Auth-gated and personalized; never statically prerendered.
export const dynamic = "force-dynamic";

export default function OnboardingPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <div className="gradient-mesh" aria-hidden />
      <div className="absolute inset-0 bg-bg-950/60" aria-hidden />
      <div className="relative z-10 flex w-full justify-center">
        <OnboardingWizard />
      </div>
    </div>
  );
}
