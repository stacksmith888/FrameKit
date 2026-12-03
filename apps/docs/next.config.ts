import type { NextConfig } from "next";

// Security headers for every response. No CSP script policy (Next.js inlines its bootstrap
// scripts); framing is refused, which is what clickjacking protection needs.
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const config: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // The studio package ships TypeScript source (its compositions power the Player previews).
  transpilePackages: ["@framekit/studio"],
  // Embedded Postgres (development, tests) loads WebAssembly and data files at run time.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Pro files are read from disk by these routes only (never public/, never in client code), so
  // they must be copied into the server output (standalone, serverless).
  outputFileTracingIncludes: {
    "/r/pro/[name]": ["./.registry/pro-out/r/**/*"],
    "/api/downloads/templates": ["./.registry/pro-out/downloads/**/*"],
    "/api/pro/bundles/[file]": ["./.registry/pro-out/bundles/**/*"],
    // Embedded databases (pglite://) migrate on first use.
    "/*": ["./drizzle/**/*"],
  },
};

export default config;
