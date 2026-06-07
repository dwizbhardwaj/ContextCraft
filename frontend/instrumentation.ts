/**
 * Server-side Sentry initialization. Runs once on server/edge startup when a
 * DSN is configured; otherwise a no-op so local/dev builds are unaffected.
 */
export async function register() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  if (
    process.env.NEXT_RUNTIME === "nodejs" ||
    process.env.NEXT_RUNTIME === "edge"
  ) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      environment: process.env.NEXT_PUBLIC_ENV ?? "production",
    });
  }
}
