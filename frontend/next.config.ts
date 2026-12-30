import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const isHttps = appUrl.startsWith("https://");
const internalApiUrl = (
  process.env.API_INTERNAL_URL ?? "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

function apiOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:8000";
  }
}

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin()}${isDev ? " ws: http://localhost:* ws://localhost:*" : ""}`,
  "media-src 'self' https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  ...(isHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  ...(isHttps
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // The floating dev badge sits on top of the sidebar footer; keep the shell clean.
  devIndicators: false,
  async rewrites() {
    // Same-origin backend proxy used by the Docker setup. The browser calls
    // /api-backend/* on the frontend origin; Next forwards it to Laravel.
    return [
      {
        source: "/api-backend/:path*",
        destination: `${internalApiUrl}/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  // No remote image hosts are allow-listed: the UI does not use next/image
  // for remote URLs, so the optimizer cannot be used as an SSRF proxy.
  images: {
    remotePatterns: [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
