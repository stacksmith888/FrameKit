import type { NextConfig } from "next";

const config: NextConfig = {
  // The studio package ships TypeScript source (its compositions power the Player previews).
  transpilePackages: ["@framekit/studio"],
  // Embedded Postgres (development, tests) loads WebAssembly and data files at run time.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default config;
