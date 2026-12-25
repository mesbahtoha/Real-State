import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Page not found' };

/** Catches unknown addresses so visitors still get the menu and footer. */
export default function MissingPage() {
  notFound();
}
