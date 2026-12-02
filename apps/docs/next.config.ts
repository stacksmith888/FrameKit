import type { NextConfig } from "next";

const config: NextConfig = {
  // The studio package ships TypeScript source (its compositions power the Player previews).
  transpilePackages: ["@framekit/studio"],
};

export default config;
