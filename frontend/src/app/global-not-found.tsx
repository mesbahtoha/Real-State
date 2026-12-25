import type { Metadata } from 'next';
import { Document } from '@/components/layout/Document';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

/** For addresses outside the public site, such as a missing file or an unknown admin page. */
export default function GlobalNotFound() {
  return (
    <Document lang="en">
      <main className="page flex min-h-dvh flex-col items-start justify-center py-20">
        <h1 className="display text-title">Nothing at this address</h1>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="link mt-6 text-lg">
          Go to the home page
        </a>
      </main>
    </Document>
  );
}
