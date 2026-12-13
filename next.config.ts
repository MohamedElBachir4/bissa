import type { NextConfig } from "next";

const config: NextConfig = {
  // Unsplash resizes images itself, so a loader is enough (no server-side optimisation).
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts" },
  async redirects() {
    return [{ source: "/", destination: "/ar", permanent: false }];
  },
};

export default config;
