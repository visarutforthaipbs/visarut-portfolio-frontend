import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  // Set turbopack root to silence the workspace detection warning
  turbopack: {
    root: __dirname,
  },
  // Configure image domains and optimization
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.sankham.cv",
        port: "",
        pathname: "/wp-content/uploads/**",
      },
      // Pictures uploaded in EmDash, and their resized copies.
      { protocol: "https", hostname: "api.sankham.cv", port: "", pathname: "/_emdash/api/media/file/**" },
      { protocol: "https", hostname: "api.sankham.cv", port: "", pathname: "/img/**" },
      {
        protocol: "https",
        hostname: "visarutsankham.com",
        port: "",
        pathname: "/wp-content/uploads/**",
      },
    ],
    // Enable image optimization
    formats: ["image/webp", "image/avif"],
  },
  // Honeypot: a fake .env (see src/lib/honeypot.ts)
  async rewrites() {
    return [{ source: "/:file(\\.env[\\w.]*)", destination: "/api/trap/env" }];
  },
  // Security & CORS headers
  async headers() {
    return [
      { source: "/en/:path*", headers: [{ key: "Content-Language", value: "en" }] },
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "unsafe-none",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
  // Enable experimental features if needed
  experimental: {
    // Add any experimental features here
  },
};

export default nextConfig;
