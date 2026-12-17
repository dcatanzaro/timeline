import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: { root: path.resolve(process.cwd()) },
  outputFileTracingIncludes: { "/posts/*": ["./posts/*.md"] },
  images: {
    // Enable image optimization
    unoptimized: false,
    // Image formats to use
    formats: ["image/avif", "image/webp"],
    // Device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    // Image sizes for different breakpoints
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Generated image URLs contain a content hash and can be cached long-term.
    minimumCacheTTL: 86400,
  },
};

export default nextConfig;
