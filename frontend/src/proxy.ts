import { NextResponse, type NextRequest } from 'next/server';

/**
 * Gives every public page its language: /about is served by app/[lang]/about with "en",
 * /bn/about with "bn". Pages stay prerendered; only the address is mapped here.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Chrome's developer tools ask for this on localhost. An empty answer is enough and costs nothing.
  if (pathname === '/.well-known/appspecific/com.chrome.devtools.json') return new NextResponse(null, { status: 204 });
  // Asked for by older browsers and by tabs without a page of ours.
  if (pathname === '/favicon.ico') return NextResponse.rewrite(new URL('/icon.svg', request.url));

  // Files in /public, sitemap.xml and robots.txt.
  if (pathname.includes('.')) return NextResponse.next();

  const url = request.nextUrl.clone();
  if (/^\/en(\/|$)/.test(pathname)) {
    // One address per page: English has no prefix.
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }
  if (/^\/bn(\/|$)/.test(pathname)) return NextResponse.next();
  url.pathname = `/en${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ['/((?!_next/|api/|admin(?:/|$)|uploads/|demo/).*)'] };
