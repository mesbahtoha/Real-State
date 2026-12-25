import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/property/ListingPage';
import { getCategory, getCategoryProperties, pageNumber } from '@/lib/server-api';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return { title: 'Category not found' };
  return {
    title: `${category.name} properties`,
    description: category.description || `${category.name} properties to buy, rent or lease in Bangladesh.`,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  return (
    <ListingPage
      crumbs={[{ label: 'Categories', href: '/categories' }, { label: category.name }]}
      title={`${category.name} properties`}
      intro={category.description}
      result={await getCategoryProperties(slug, pageNumber(await searchParams))}
      basePath={`/categories/${slug}`}
      filterHref={`/properties?category=${slug}`}
      empty={`No ${category.name.toLowerCase()} listings right now`}
    />
  );
}
