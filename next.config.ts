import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/categoires",
        destination: "/categories",
        permanent: true,
      },
      {
        source: "/search",
        destination: "/products",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
