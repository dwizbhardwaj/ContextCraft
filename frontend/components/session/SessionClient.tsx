"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./useSession";
import { useToasts, ToastViewport } from "./Toast";
import { useGamification } from "@/components/gamification/GamificationProvider";
import { ChatPanel } from "./ChatPanel";
import { SessionStats } from "./SessionStats";

export function SessionClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const { toasts, push, dismiss } = useToasts();
  const { runCheck } = useGamification();
  const session = useSession(sessionId, push);

  // After ending, run the gamification check (XP/badges) then return home.
  useEffect(() => {
    if (!session.ended) return;
    let cancelled = false;
    (async () => {
      await runCheck();
      if (!cancelled) {
        setTimeout(() => router.push("/dashboard"), 1600);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session.ended, router, runCheck]);

  return (
    <>
      <ToastViewport toasts={toasts} onDismiss={dismiss} />

      <div className="flex h-[calc(100vh-4rem)] flex-col lg:flex-row">
        {/* LEFT — chat (60%) */}
        <div className="flex min-h-0 flex-1 flex-col border-r border-[var(--border-subtle)] lg:w-[60%]">
          <ChatPanel
            messages={session.messages}
            streaming={session.streaming}
            isStreaming={session.isStreaming}
            isAiTyping={session.isAiTyping}
            ended={session.ended}
            onSend={session.send}
            onEnd={session.finish}
          />
        </div>

        {/* RIGHT — live stats (40%) */}
        <aside className="hidden min-h-0 w-[40%] shrink-0 bg-bg-950/40 lg:block">
          <SessionStats
            bloomLevel={session.bloomLevel}
            score={session.score}
            concepts={session.concepts}
            reviewConcepts={session.reviewConcepts}
            streak={session.streak}
            relatedChunks={session.relatedChunks}
          />
        </aside>
      </div>
    </>
  );
}
