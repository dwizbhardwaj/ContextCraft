import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

/**
 * Centered, full-height layout for the Clerk auth pages with the marketing
 * gradient-mesh backdrop. Rendered outside the app shell.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div className="gradient-mesh" aria-hidden />
      <div className="absolute inset-0 bg-bg-950/50" aria-hidden />

      <Link href="/" className="relative z-10 mb-8" aria-label="ContextCraft home">
        <Logo />
      </Link>

      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}
