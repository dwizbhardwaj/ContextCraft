import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://contextcraft.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Keep authenticated app surfaces and shareable reports out of the index.
        disallow: [
          "/dashboard",
          "/learn",
          "/library",
          "/progress",
          "/profile",
          "/settings",
          "/onboarding",
          "/share/",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
