import Link from "next/link";
import { getReport } from "@/lib/api";
import { ReportCard } from "@/components/progress/ReportCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Learning report · ContextCraft",
};

export default async function SharePage({
  params,
}: {
  params: { token: string };
}) {
  let report = null;
  let notFound = false;
  try {
    report = await getReport(params.token);
  } catch {
    notFound = true;
  }

  const expired = report?.expired;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div className="gradient-mesh" aria-hidden />
      <div className="absolute inset-0 bg-bg-950/50" aria-hidden />

      <div className="relative z-10 flex flex-col items-center gap-8">
        {notFound || !report ? (
          <Message
            title="Report not found"
            body="This shareable report doesn't exist or was removed."
          />
        ) : expired ? (
          <Message
            title="This report has expired"
            body="Shareable reports are available for 90 days after generation."
          />
        ) : (
          <ReportCard payload={report.payload} date={report.createdAt} />
        )}

        <Link
          href="/"
          className="rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow-sm transition-shadow hover:shadow-glow"
        >
          Try ContextCraft
        </Link>
      </div>
    </div>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass max-w-md rounded-2xl bg-glass-gradient p-8 text-center">
      <h1 className="font-heading text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{body}</p>
    </div>
  );
}
