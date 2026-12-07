import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'coremediagroup.sgp1.digitaloceanspaces.com',
        pathname: '/production/events/**',
      },
    ],
  },
};

export default nextConfig;
