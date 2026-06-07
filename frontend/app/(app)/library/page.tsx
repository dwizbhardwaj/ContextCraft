import { PageWrapper } from "@/components/layout/PageWrapper";
import { LibraryClient } from "@/components/library/LibraryClient";

export const metadata = {
  title: "Library · ContextCraft",
};

// Uses Clerk auth + live data; not statically prerendered.
export const dynamic = "force-dynamic";

export default function LibraryPage() {
  return (
    <PageWrapper>
      <section className="mb-6 space-y-1">
        <h2 className="font-heading text-2xl font-bold md:text-3xl">Library</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Upload documents to build your knowledge base. Each one is chunked and
          embedded so you can learn from it.
        </p>
      </section>
      <LibraryClient />
    </PageWrapper>
  );
}
