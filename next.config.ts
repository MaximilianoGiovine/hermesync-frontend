import type { NextConfig } from "next";

const INTERNAL_API = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${INTERNAL_API}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
