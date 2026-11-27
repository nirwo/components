import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@prism/react", "@prism/tokens"],
};

export default nextConfig;
