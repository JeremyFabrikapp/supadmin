import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  transpilePackages: ["@supadmin/lib", "@supadmin/types"],
}

export default nextConfig
