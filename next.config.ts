import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  distDir: ".next",
  reactStrictMode: true,
  transpilePackages: ["@agstudio/ui"],
}

export default nextConfig
