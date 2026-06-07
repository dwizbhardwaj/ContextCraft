import { Suspense } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { LearnLauncher } from "@/components/session/LearnLauncher";

export const metadata = {
  title: "Learn · ContextCraft",
};

export const dynamic = "force-dynamic";

export default function LearnPage() {
  return (
    <PageWrapper>
      <Suspense fallback={null}>
        <LearnLauncher />
      </Suspense>
    </PageWrapper>
  );
}
