"use client";

import { useEffect, useState } from "react";
import { SWRConfig } from "swr";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/** Initializes Sentry on the client when a DSN is configured. No-op otherwise. */
function useSentry() {
  useEffect(() => {
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
    if (!dsn) return;
    import("@sentry/nextjs")
      .then((Sentry) => {
        Sentry.init({
          dsn,
          tracesSampleRate: 0.1,
          replaysSessionSampleRate: 0,
          environment: process.env.NEXT_PUBLIC_ENV ?? "production",
        });
      })
      .catch(() => {
        /* Sentry optional */
      });
  }, []);
}

export function Providers({ children }: { children: React.ReactNode }) {
  useSentry();

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 2,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SWRConfig
        value={{
          revalidateOnFocus: false,
          dedupingInterval: 10_000,
          errorRetryCount: 3,
        }}
      >
        {children}
      </SWRConfig>
    </QueryClientProvider>
  );
}
