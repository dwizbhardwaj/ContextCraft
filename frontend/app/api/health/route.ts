import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Lightweight health check for uptime monitors and Vercel. */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "contextcraft-frontend",
    timestamp: new Date().toISOString(),
  });
}
