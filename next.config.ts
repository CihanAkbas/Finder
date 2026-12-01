import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.gtabase.com', port: '', pathname: '/images/gta-6/vehicles/standouts/andrew-nodes-thrax.jpg', search: '' },
      { protocol: 'https', hostname: 'www.rockstargames.com', port: '', pathname: '/VI/_next/static/media/*.jpg', search: '' },
      { protocol: 'https', hostname: 'media.mapgenie.io', port: '', pathname: '/storage/media/**', search: '' },
      { protocol: 'https', hostname: 'cdn.gtafits.com', port: '', pathname: '/gta6/comps/**', search: '' },
      { protocol: 'https', hostname: 'cdn.gtafits.com', port: '', pathname: '/gta6/items/renders-v1/**', search: '' },
      { protocol: 'https', hostname: 'cdn.gtafits.com', port: '', pathname: '/gta6/items/icons-v1/**', search: '' },
    ],
    maximumRedirects: 0,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
