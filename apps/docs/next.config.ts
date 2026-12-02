import type { NextConfig } from "next";

const config: NextConfig = {
  // The studio package ships TypeScript source (its compositions power the Player previews).
  transpilePackages: ["@framekit/studio"],
  // Embedded Postgres (development, tests) loads WebAssembly and data files at run time.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Pro files are read from disk by these routes only (never public/, never in client code), so
  // they must be copied into the server output (standalone, serverless).
  outputFileTracingIncludes: {
    "/r/pro/[name]": ["./.registry/pro-out/r/**/*"],
    "/api/downloads/templates": ["./.registry/pro-out/downloads/**/*"],
    // Embedded databases (pglite://) migrate on first use.
    "/*": ["./drizzle/**/*"],
  },
};

export default config;
