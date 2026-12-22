import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// A Cloudflare build without the public URL would publish localhost canonicals.
if (process.env.WORKERS_CI && !process.env.NEXT_PUBLIC_SITE_URL) {
  throw new Error("Set NEXT_PUBLIC_SITE_URL as a build variable in Workers Builds (see docs/DEPLOY.md).");
}

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
];

const nextConfig: NextConfig = {
  // Cloudflare Workers has no Next.js image optimiser; <Photo> serves
  // pre-sized WebP files instead (scripts/optimise-images.py).
  images: { unoptimized: true },
  poweredByHeader: false,
  experimental: {
    // app/global-not-found.tsx handles URLs outside /en and /zh.
    globalNotFound: true,
  },
  async redirects() {
    return [
      { source: "/", destination: "/en", permanent: false },
      // Each keyword guide lives in one language only.
      { source: "/zh/guides/wedding-banquet-price-per-table-kl", destination: "/zh/guides/jilongpo-hunyan-jiage", permanent: true },
      { source: "/en/guides/jilongpo-hunyan-jiage", destination: "/en/guides/wedding-banquet-price-per-table-kl", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/editorial/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;

// Gives `next dev` the Cloudflare bindings (a local SQLite-backed D1) from wrangler.jsonc.
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}
