import { SessionClient } from "@/components/session/SessionClient";

export const metadata = {
  title: "Learning session · ContextCraft",
};

export const dynamic = "force-dynamic";

export default function SessionPage({
  params,
}: {
  params: { sessionId: string };
}) {
  return <SessionClient sessionId={params.sessionId} />;
}
