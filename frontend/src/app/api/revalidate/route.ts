import { revalidateTag } from 'next/cache';
import { env } from '@/config/env';
import { CONTENT } from '@/lib/server-api';

/** Called by the admin area after each change, so visitors see it at once. Only a signed-in admin may ask. */
export async function POST(request: Request) {
  const me = await fetch(`${env.serverApiUrl}/auth/me`, {
    headers: { cookie: request.headers.get('cookie') ?? '' },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!me?.ok) return Response.json({ success: false }, { status: me?.status === 401 ? 401 : 502 });
  revalidateTag(CONTENT, { expire: 0 });
  return Response.json({ success: true });
}
