import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  webpack: (config) => {
    config.resolve.alias.pagedjs = "pagedjs/dist/paged.esm.js";
    return config;
  },
  turbopack: {
    resolveAlias: {
      pagedjs: "../../node_modules/pagedjs/dist/paged.esm.js",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  transpilePackages: ["@cv/shared"],
};

export default nextConfig;
