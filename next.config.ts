import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 31 dias: as fotos do site só mudam com nome novo, então não precisam ser refeitas a cada 4 h
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
