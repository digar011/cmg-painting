/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ['image/avif', 'image/webp'],
    // Only Sanity is used for remote images. A wildcard host would let anyone use this site's
    // image optimizer as an open proxy (bandwidth and billing abuse).
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
  async redirects() {
    return [
      {
        // One canonical host: www and apex both served 200, splitting ranking signals.
        source: '/:path*',
        has: [{ type: 'host', value: 'www.cmgpaintinganddesign.com' }],
        destination: 'https://cmgpaintinganddesign.com/:path*',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
