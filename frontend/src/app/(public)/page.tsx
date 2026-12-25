import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FaqList } from '@/components/content/FaqList';
import { PropertyCard, PropertyGrid } from '@/components/property/PropertyCard';
import { NeighborhoodScene } from '@/components/scene/NeighborhoodScene';
import { HeroSearch } from '@/components/search/HeroSearch';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { env } from '@/config/env';
import {
  getCategories, getFaqs, getFeatured, getHomepage, getLatest, getLocationTree, getPropertyTypes, getTestimonials, pageMetadata, siteName,
} from '@/lib/server-api';
import { jsonLd, plural, safeHref } from '@/lib/utils';
import type { HomepageSection } from '@/types/homepage';
import type { Property } from '@/types/property';

export const revalidate = 300;

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata('home', '/', {
    title: 'Flats, houses, land and offices across Bangladesh',
    description: 'Search flats, houses, land and commercial space to buy, rent or lease across Bangladesh, then book a visit.',
  });

/** Used until the database has been seeded. After that, admins control order and visibility. */
const DEFAULT_ORDER = ['hero', 'featured-properties', 'categories', 'locations', 'why-us', 'latest-properties', 'statistics', 'testimonials', 'faq', 'cta'];

const WHY = [
  ['See the floor before you go', 'Flats show which floor they are on and which way they face, drawn as a building you can turn around.'],
  ['Know what has been checked', 'A listing carries the verified mark only after our team has gone through its details.'],
  ['Pick your own time', 'Choose a day and a part of the day on the listing itself. We call to confirm.'],
];

export default async function HomePage() {
  const [sections, featured, newest, categories, types, divisions, testimonials, faqs, name] = await Promise.all([
    getHomepage(), getFeatured(5), getLatest(11), getCategories(), getPropertyTypes(), getLocationTree(), getTestimonials(), getFaqs(), siteName(),
  ]);
  const list: Array<Partial<HomepageSection> & { sectionKey: string }> = sections.length ? sections : DEFAULT_ORDER.map((sectionKey) => ({ sectionKey }));
  const districts = divisions.flatMap((d) => d.districts).filter((d) => d.propertyCount);
  const total = categories.reduce((n, c) => n + (c._count?.properties ?? 0), 0);
  // A listing already shown as featured is not repeated further down.
  const showsFeatured = list.some((s) => s.sectionKey === 'featured-properties');
  const latest = newest.filter((p) => !showsFeatured || !featured.some((f) => f.id === p.id)).slice(0, 6);
  // With no listings at all, one invitation reads better than two empty shelves.
  const nothingYet = !newest.length;

  const render: Record<string, (s: Partial<HomepageSection>) => ReactNode> = {
    hero: (s) => (
      <section className="relative overflow-hidden bg-mist">
        <div className="page relative grid lg:min-h-[43rem] lg:grid-cols-[minmax(0,27rem)_1fr] lg:gap-6">
          <div className="relative z-10 flex flex-col justify-center pb-6 pt-10 lg:py-14">
            <h1 className="display text-hero lg:-mr-10">{s.title || 'Find your next home in Bangladesh'}</h1>
            <p className="mt-5 text-lg text-ink-soft">{s.subtitle || 'Flats, houses, land and offices to buy, rent or lease.'}</p>
            {s.description && <p className="mt-2 text-ink-soft">{s.description}</p>}
            <div className="mt-7">
              <HeroSearch types={types} />
            </div>
            {s.buttonText && (
              <ButtonLink href={safeHref(s.buttonUrl, '/properties')} variant="outline" className="mt-4 self-start">
                {s.buttonText}
              </ButtonLink>
            )}
          </div>
          <div className="relative -mx-5 h-[25rem] sm:-mx-8 sm:h-[32rem] lg:absolute lg:inset-y-0 lg:left-[26rem] lg:right-[-7rem] lg:mx-0 lg:h-auto">
            <NeighborhoodScene categories={categories} />
          </div>
        </div>
      </section>
    ),
    'featured-properties': (s) =>
      featured.length ? (
        <Section title={s.title || 'Featured properties'} more={{ href: '/properties?featured=true', label: 'See all featured' }}>
          <Showcase properties={featured} />
        </Section>
      ) : null,
    categories: (s) =>
      categories.length ? (
        <Section title={s.title || 'Browse by category'} tone="mist">
          <ul className="border-t border-ink/20">
            {categories.map((c) => (
              <li key={c.id} className="border-b border-ink/20">
                <Link href={`/categories/${c.slug}`} prefetch className="group -mx-4 grid items-baseline gap-x-8 gap-y-1 rounded-md px-4 py-5 hover:bg-sun sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
                  <span className="display text-3xl sm:text-4xl">{c.name}</span>
                  <span className="text-ink-soft group-hover:text-ink">{c.description}</span>
                  <span className="font-semibold">{plural(c._count?.properties ?? 0, 'property', 'properties')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null,
    locations: (s) =>
      districts.length ? (
        <Section title={s.title || 'Popular locations'} more={{ href: '/locations', label: 'See all locations' }}>
          <ul className="flex flex-wrap gap-x-10 gap-y-4">
            {[...districts].sort((a, b) => b.propertyCount! - a.propertyCount!).slice(0, 12).map((d) => (
              <li key={d.id}>
                <Link href={`/locations/${d.slug}`} className="display text-2xl hover:text-pond hover:underline hover:underline-offset-8 sm:text-3xl">
                  {d.name} <span className="font-sans text-base font-normal text-ink-soft">{d.propertyCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null,
    'why-us': (s) => (
      <Section title={s.title || 'What you can expect'} intro={s.description || s.subtitle} tone="pond">
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          {WHY.map(([title, text]) => (
            <div key={title}>
              <h3 className="display text-xl">{title}</h3>
              <p className="mt-2 text-white/85">{text}</p>
            </div>
          ))}
        </div>
      </Section>
    ),
    'latest-properties': (s) =>
      nothingYet ? (
        <Section title={s.title || 'Latest properties'}>
          <EmptyState
            title="The first listings are on their way"
            description="Tell us what you are looking for and we will call you when something fits."
            action={<ButtonLink href="/contact">Tell us what you need</ButtonLink>}
          />
        </Section>
      ) : latest.length ? (
        <Section title={s.title || 'Latest properties'} more={{ href: '/properties', label: 'See all properties' }}>
          <PropertyGrid properties={latest} />
        </Section>
      ) : null,
    statistics: (s) =>
      total > 0 ? (
        <Section title={s.title || 'On the site today'} tone="mist">
          <p className="display max-w-4xl text-title text-pond">
            {plural(total, 'property', 'properties')}
            {districts.length > 0 && ` in ${plural(districts.length, 'district')}`}, from plots and shops to family homes.
          </p>
        </Section>
      ) : null,
    testimonials: (s) =>
      testimonials.length ? (
        <Section title={s.title || 'What clients say'}>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 6).map((t) => (
              <figure key={t.id} className="border-l-4 border-sun pl-5">
                {!!t.rating && <p className="mb-2 text-sm font-semibold text-ink-soft">Rated {t.rating} out of 5</p>}
                <blockquote className="text-lg leading-relaxed">{t.review}</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  {t.imageUrl && <SmartImage src={t.imageUrl} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />}
                  <span>
                    <span className="font-semibold">{t.name}</span>
                    {t.designation && <span className="block text-ink-soft">{t.designation}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      ) : null,
    faq: (s) =>
      faqs.length ? (
        <section className="page grid gap-8 py-16 sm:py-20 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div>
            <h2 className="display text-title">{s.title || 'Common questions'}</h2>
            <Link href="/faq" className="link mt-4 inline-block">
              See all questions
            </Link>
          </div>
          <FaqList items={faqs.slice(0, 5)} />
        </section>
      ) : null,
    cta: (s) => (
      <section className="bg-sun">
        <div className="page flex flex-col items-start gap-8 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="display max-w-2xl text-title">{s.title || 'Tell us what you are looking for'}</h2>
            {(s.subtitle || s.description) && <p className="mt-2 max-w-xl text-lg">{s.subtitle || s.description}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={safeHref(s.buttonUrl, '/contact')} variant="dark" size="lg">
              {s.buttonText || 'Contact us'}
            </ButtonLink>
            <ButtonLink href="/properties" variant="outline" size="lg">
              Browse properties
            </ButtonLink>
          </div>
        </div>
      </section>
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'RealEstateAgent',
          name,
          url: env.siteUrl,
          areaServed: 'Bangladesh',
        })}
      />
      {list.map((s) => {
        const node = render[s.sectionKey]?.(s);
        return node ? <div key={s.sectionKey}>{node}</div> : null;
      })}
    </>
  );
}

const TONES = { white: '', mist: 'bg-mist', pond: 'bg-pond text-white' } as const;

function Section({ title, intro, more, tone = 'white', children }: { title: string; intro?: string | null; more?: { href: string; label: string }; tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <section className={TONES[tone]}>
      <div className="page py-16 sm:py-20">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 className="display text-title">{title}</h2>
          {more && (
            <Link href={more.href} className="link">
              {more.label}
            </Link>
          )}
        </div>
        {intro && <p className="-mt-4 mb-8 max-w-2xl text-lg opacity-85">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

/** One large listing beside four smaller ones; an even grid when there are too few to fill it. */
function Showcase({ properties }: { properties: Property[] }) {
  if (properties.length < 5) return <PropertyGrid properties={properties} className={properties.length === 4 ? 'lg:grid-cols-4' : undefined} />;
  const [first, ...rest] = properties;
  return (
    <div className="grid gap-x-6 gap-y-10 lg:grid-cols-2">
      <PropertyCard property={first} large />
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
        {rest.slice(0, 4).map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>
    </div>
  );
}
