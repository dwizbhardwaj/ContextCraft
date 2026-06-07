import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { clerkAppearance } from "@/lib/clerkAppearance";
import { Providers } from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://contextcraft.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ContextCraft — Learn Anything. Fill Every Gap.",
    template: "%s · ContextCraft",
  },
  description:
    "AI-powered adaptive learning. Upload any document and master it through Socratic questioning that adapts to how you think.",
  keywords: [
    "adaptive learning",
    "Socratic method",
    "AI tutor",
    "Bloom's taxonomy",
    "knowledge graph",
    "spaced learning",
  ],
  authors: [{ name: "ContextCraft" }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "ContextCraft — Learn Anything. Fill Every Gap.",
    description:
      "Upload any document and master it through adaptive Socratic dialogue.",
    siteName: "ContextCraft",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ContextCraft — adaptive learning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ContextCraft — Learn Anything. Fill Every Gap.",
    description:
      "Upload any document and master it through adaptive Socratic dialogue.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a14",
  width: "device-width",
  initialScale: 1,
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );

  // Only wrap in ClerkProvider when configured, so the app builds and runs
  // locally without Clerk credentials.
  if (CLERK_KEY) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { ClerkProvider } = require("@clerk/nextjs");
    return (
      <ClerkProvider
        appearance={clerkAppearance}
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        signInFallbackRedirectUrl="/dashboard"
        signUpFallbackRedirectUrl="/onboarding"
      >
        {content}
      </ClerkProvider>
    );
  }

  return content;
}
