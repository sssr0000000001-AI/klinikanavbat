import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app reads cookies and the clock on every request, so the default
  // static rendering assumptions do not apply.
  cacheComponents: false,
  // PGlite ships a WASM build of PostgreSQL. Bundling it rewrites import.meta
  // and breaks its filesystem layer, so it has to stay an external package.
  serverExternalPackages: ["@electric-sql/pglite"],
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
