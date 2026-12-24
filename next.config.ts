import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The live site uses /creative/, /performance/ ... so keep trailing slashes.
  trailingSlash: true,
  poweredByHeader: false,
  // Page markup is read from content/pages at build time; keep it in standalone output too.
  outputFileTracingIncludes: { '/**': ['./content/pages/**'] },
  async headers() {
    return [
      {
        // Script files written by scripts/import-legacy.mjs carry a content hash in their name.
        source: '/legacy/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
