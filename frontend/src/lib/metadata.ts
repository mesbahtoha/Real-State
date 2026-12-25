import type { Metadata } from 'next';
import { localHref } from '@/i18n/core';
import { getLang, translator } from '@/i18n/server';
import { getSeo } from '@/lib/server-api';
import type { SeoSetting } from '@/types/settings';

/**
 * Title, description and the page's address in both languages. With a pageKey, what an admin
 * wrote under Search engines comes first.
 */
export async function pageMetadata(pageKey: string | null, path: string, fallback: { title: string; description: string }, image?: string): Promise<Metadata> {
  const [seo, lang] = await Promise.all([pageKey ? getSeo(pageKey) : ({} as Partial<SeoSetting>), getLang()]);
  const t = translator(lang);
  const title = t(seo.metaTitle || fallback.title);
  const description = t(seo.metaDescription || fallback.description);
  const url = localHref(lang, path);
  return {
    title,
    description,
    keywords: seo.keywords || undefined,
    alternates: { canonical: url, languages: { en: path, bn: localHref('bn', path), 'x-default': path } },
    openGraph: { title, description, url, locale: lang === 'bn' ? 'bn_BD' : 'en_BD', images: [seo.ogImage || image || '/og.jpg'] },
  };
}
