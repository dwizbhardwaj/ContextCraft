"use client";

import Link from "next/link";
import { clerkAppearance } from "@/lib/clerkAppearance";

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

type Mode = "sign-in" | "sign-up";

interface ClerkAuthFormProps {
  mode: Mode;
}

/**
 * Renders Clerk's SignIn/SignUp when Clerk is configured. Otherwise shows a
 * styled placeholder so the page builds and renders without Clerk keys.
 */
export function ClerkAuthForm({ mode }: ClerkAuthFormProps) {
  if (!CLERK_KEY) {
    return <AuthPlaceholder mode={mode} />;
  }

  // Only resolve the Clerk import when a key is present.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { SignIn, SignUp } = require("@clerk/nextjs");

  if (mode === "sign-up") {
    return (
      <SignUp
        appearance={clerkAppearance}
        signInUrl="/sign-in"
        forceRedirectUrl="/onboarding"
      />
    );
  }

  return (
    <SignIn
      appearance={clerkAppearance}
      signUpUrl="/sign-up"
      forceRedirectUrl="/dashboard"
    />
  );
}

/** Build/dev fallback shown when Clerk env keys are absent. */
function AuthPlaceholder({ mode }: { mode: Mode }) {
  const isSignUp = mode === "sign-up";
  return (
    <div className="glass rounded-2xl bg-glass-gradient p-8 text-center">
      <h1 className="font-heading text-xl font-semibold">
        {isSignUp ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Authentication is not configured yet. Add your Clerk keys to
        <code className="mx-1 rounded bg-bg-800 px-1.5 py-0.5 text-xs text-accent-400">
          .env.local
        </code>
        to enable {isSignUp ? "sign up" : "sign in"}.
      </p>
      <Link
        href={isSignUp ? "/sign-in" : "/sign-up"}
        className="mt-6 inline-block text-sm font-medium text-accent-400 hover:text-accent-500"
      >
        {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
      </Link>
    </div>
  );
}
