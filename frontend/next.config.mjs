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
  // Only the Docker image and the cPanel package need the self-contained server bundle.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  images: {
    // Uploads live on Cloudinary. Other hosts are shown without optimisation (see SmartImage).
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
  experimental: {
    // Longer than the 30 seconds the API may take, so its own answer reaches the browser.
    proxyTimeout: 35_000,
    // Going back to a filtered list shows it at once instead of asking the server again.
    staleTimes: { dynamic: 30 },
    // The site and the admin area each have their own root layout, so the shared 404 page is separate.
    globalNotFound: true,
  },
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
