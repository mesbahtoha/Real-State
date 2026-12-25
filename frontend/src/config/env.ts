const trim = (url: string) => url.replace(/\/+$/, '');

export const env = {
  /** Reached by visitors' browsers. */
  apiUrl: trim(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'),
  /** Reached by this Next.js server; may be a private network address. */
  serverApiUrl: trim(process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'),
  siteUrl: trim(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
} as const;
