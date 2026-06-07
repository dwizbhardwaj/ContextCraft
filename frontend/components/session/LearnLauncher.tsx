"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/clerkClient";
import { GraduationCap, AlertCircle } from "lucide-react";
import { startSession } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";

export function LearnLauncher() {
  const router = useRouter();
  const params = useSearchParams();
  const { getToken } = useAuth();
  const docId = params.get("doc");
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!docId || started.current) return;
    started.current = true;
    (async () => {
      try {
        const token = await getToken();
        const res = await startSession(docId, token);
        router.replace(`/learn/${res.sessionId}`);
      } catch {
        setError("Couldn't start a session for that document.");
      }
    })();
  }, [docId, getToken, router]);

  if (docId && !error) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <Spinner variant="ring" size="lg" />
          <p className="text-sm text-[var(--text-secondary)]">
            Preparing your Socratic session…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="glass max-w-md rounded-2xl bg-glass-gradient p-8 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent-gradient shadow-glow">
          {error ? (
            <AlertCircle className="h-7 w-7 text-white" />
          ) : (
            <GraduationCap className="h-7 w-7 text-white" />
          )}
        </div>
        <h2 className="font-heading text-xl font-semibold">
          {error ?? "Pick something to learn"}
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Head to your library and hit “Start Learning” on a ready document to
          begin an adaptive session.
        </p>
        <Link
          href="/library"
          className="mt-6 inline-block rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow-sm transition-shadow hover:shadow-glow"
        >
          Go to Library
        </Link>
      </div>
    </div>
  );
}
