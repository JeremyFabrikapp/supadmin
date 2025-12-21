import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  distDir: ".next",
  reactStrictMode: true,
  transpilePackages: ["@supadmin/hooks", "@supadmin/lib", "@supadmin/types"],
  eslint: {
    ignoreDuringBuilds: false,
  },
}

export default nextConfig
