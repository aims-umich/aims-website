import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md is maintained by hand; stop `next dev` from writing to it.
  agentRules: false,
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tpkuotriweftlyysataa.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    agentUpgrade: false,
    serverActions: {
      bodySizeLimit: "20mb",
    },
    // Uploads pass through proxy.ts, which otherwise truncates bodies at 10MB.
    proxyClientMaxBodySize: "20mb",
  },
};

export default nextConfig;

