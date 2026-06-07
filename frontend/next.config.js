/** @type {import('next').NextConfig} */

// Build image remotePatterns from configured storage hosts.
const remotePatterns = [];
for (const host of [
  process.env.NEXT_PUBLIC_S3_PUBLIC_HOST,
  process.env.NEXT_PUBLIC_R2_PUBLIC_HOST,
]) {
  if (host) {
    remotePatterns.push({
      protocol: "https",
      hostname: host.replace(/^https?:\/\//, ""),
    });
  }
}
// Sensible defaults for common S3 / R2 domains.
remotePatterns.push(
  { protocol: "https", hostname: "**.r2.cloudflarestorage.com" },
  { protocol: "https", hostname: "**.s3.amazonaws.com" },
  { protocol: "https", hostname: "**.amazonaws.com" },
);

// Optional API proxy: forward /api/backend/* to the FastAPI service.
const BACKEND_URL = process.env.BACKEND_URL;

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  poweredByHeader: false,
  experimental: {
    instrumentationHook: true,
  },
  images: {
    remotePatterns,
  },
  async rewrites() {
    if (!BACKEND_URL) return [];
    return [
      {
        source: "/api/backend/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

module.exports = withBundleAnalyzer(nextConfig);
