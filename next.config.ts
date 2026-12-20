import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Service images come from ImgBB, Google avatars and Unsplash (demo seed data)
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
