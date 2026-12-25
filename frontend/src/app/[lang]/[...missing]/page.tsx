import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getT } from '@/i18n/server';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT())('Page not found') });

/** Catches unknown addresses so visitors still get the menu and footer. */
export default function MissingPage() {
  notFound();
}
