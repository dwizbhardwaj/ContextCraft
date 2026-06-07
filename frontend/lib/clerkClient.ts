"use client";

/**
 * Auth hook wrapper. Uses Clerk when a publishable key is configured; otherwise
 * falls back to a no-auth dev stub so the app runs locally without Clerk.
 * In dev-stub mode `getToken` returns null and the backend resolves requests to
 * the demo user, so the seeded demo is fully browsable.
 */
import * as clerk from "@clerk/nextjs";

const HAS_CLERK = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

type AuthShape = {
  getToken: () => Promise<string | null>;
  isSignedIn: boolean;
  isLoaded: boolean;
  userId: string | null;
};

export function useAuth(): AuthShape {
  if (HAS_CLERK) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const a = clerk.useAuth();
    return {
      getToken: () => a.getToken(),
      isSignedIn: !!a.isSignedIn,
      isLoaded: a.isLoaded,
      userId: a.userId ?? null,
    };
  }
  return {
    getToken: async () => null,
    isSignedIn: true,
    isLoaded: true,
    userId: "dev-user",
  };
}

export function useUser() {
  if (HAS_CLERK) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return clerk.useUser();
  }
  return { user: null, isLoaded: true, isSignedIn: true } as ReturnType<
    typeof clerk.useUser
  >;
}
