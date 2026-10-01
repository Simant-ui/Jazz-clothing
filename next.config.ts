import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/categoires",
        destination: "/categories",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
