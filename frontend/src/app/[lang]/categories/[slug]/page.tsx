import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/property/ListingPage';
import { getT } from '@/i18n/server';
import { pageMetadata } from '@/lib/metadata';
import { getCategory, getCategoryProperties, pageNumber } from '@/lib/server-api';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const category = await getCategory((await params).slug);
  if (!category) return { title: t('Category not found') };
  const name = t(category.name);
  return pageMetadata(null, `/categories/${category.slug}`, {
    title: t('{name} properties', { name }),
    description: t(category.description || '{name} properties to buy, rent or lease in Bangladesh.', { name }),
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const t = await getT();
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const name = t(category.name);
  return (
    <ListingPage
      crumbs={[{ label: t('Categories'), href: '/categories' }, { label: name }]}
      title={t('{name} properties', { name })}
      intro={category.description && t(category.description)}
      result={await getCategoryProperties(slug, pageNumber(await searchParams))}
      basePath={`/categories/${slug}`}
      filterHref={`/properties?category=${slug}`}
      empty={t('No {name} listings right now', { name: name.toLowerCase() })}
    />
  );
}
