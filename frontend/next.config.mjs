const apiUrl = (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Only the Docker image needs the self-contained server bundle.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  images: {
    // Uploads live on Cloudinary. Other hosts are shown without optimisation (see SmartImage).
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
  // Going back to a filtered list shows it at once instead of asking the server again.
  experimental: { staleTimes: { dynamic: 30 } },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  // Admin requests go through this domain so the session cookie is always first-party.
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: `${apiUrl}/:path*` },
      // Photos the API keeps itself when Cloudinary is not set up.
      { source: '/uploads/:path*', destination: `${apiUrl.replace(/\/api\/v1$/, '')}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
