import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for `build:static`; otherwise emit a self-contained server for Docker.
  output: process.env.NEXT_STATIC_EXPORT === "1" ? "export" : "standalone",
  images: { unoptimized: true },
  trailingSlash: true,
  devIndicators: false,
};

export default nextConfig;
