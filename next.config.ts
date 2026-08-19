import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "colegioomegamuriae.com.br" },
      { protocol: "https", hostname: "*.colegioomegamuriae.com.br" },
    ],
  },
};

export default nextConfig;
