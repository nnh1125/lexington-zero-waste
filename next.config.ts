import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    // Pin the root to THIS folder so it ignores parent lockfiles
    root: __dirname,
  },
};

export default nextConfig;
