import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BadgeCheck, Check, MapPin, Phone, Play } from 'lucide-react';
import { ContactTabs } from '@/components/forms/LeadForms';
import { WhatsAppIcon, WhatsAppLink } from '@/components/layout/WhatsAppLink';
import { Elevation } from '@/components/property/Elevation';
import { placeOf, PropertyGrid } from '@/components/property/PropertyCard';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { BuildingView } from '@/components/scene/BuildingView';
import { buttonClass, ButtonLink } from '@/components/ui/Button';
import { Badge, Breadcrumb } from '@/components/ui/Feedback';
import { Link } from '@/components/ui/Link';
import { env } from '@/config/env';
import { localHref } from '@/i18n/core';
import { getLang, getT } from '@/i18n/server';
import { PRICE_TYPE_LABELS, PURPOSE_LABELS } from '@/lib/constants';
import { pageMetadata } from '@/lib/metadata';
import { getProperties, getProperty, getSettings, getSimilar } from '@/lib/server-api';
import { cn, floorLabel, formatArea, formatPrice, formatPriceExact, jsonLd, phoneHref, plural } from '@/lib/utils';
import { TrackView } from './TrackView';

type Props = { params: Promise<{ slug: string }> };

// Kept once built, so links to a listing can load it before the click.
export const revalidate = 300;

/** The newest listings are built ahead of time, the rest on their first visit. */
export async function generateStaticParams() {
  try {
    return (await getProperties(new URLSearchParams({ limit: '50' }))).data.map(({ slug }) => ({ slug }));
  } catch {
    // The API may be out of reach during a build, for example inside Docker.
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const p = await getProperty((await params).slug);
  if (!p) return { title: t('Property not found') };
  const title = p.seoTitle || p.title;
  const place = placeOf(p, t);
  const description = p.seoDescription || p.shortDescription || `${p.title}${place ? `, ${place}` : ''}. ${t(formatPrice(p.price, p.priceType))}.`;
  const path = `/properties/${p.slug}`;
  return pageMetadata(null, path, { title, description }, p.seoImage || p.images?.[0]?.url);
}

export default async function PropertyPage({ params }: Props) {
  const t = await getT();
  const { slug } = await params;
  const [p, settings, similar] = await Promise.all([getProperty(slug), getSettings(), getSimilar(slug)]);
  if (!p) notFound();

  const url = env.siteUrl + localHref(await getLang(), `/properties/${p.slug}`);
  const chat = settings.whatsappNumber || settings.phone;
  const tel = settings.phone && phoneHref(settings.phone);
  const chatText = `${t('Hello, I am interested in:')}\n\n${p.title}\n${t('Property ID')}: ${p.propertyId}\n${url}`;
  const closed = p.status === 'SOLD' ? 'sold' : p.status === 'RENTED' ? 'rented' : null;
  const isLand = /land|plot/.test(p.propertyType?.slug ?? '');
  const amenities = (p.amenities ?? []).map((a) => t(a.amenity.name));
  const exact = p.priceType === 'CALL_FOR_PRICE' ? null : formatPriceExact(p.price);
  const map =
    p.latitude != null && p.longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`
      : p.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.address)}`
        : null;

  const facts: Array<[string, string | null]> = [
    ['Size', formatArea(p.areaSqft)],
    ['Bedrooms', p.bedrooms?.toString() ?? null],
    ['Bathrooms', p.bathrooms?.toString() ?? null],
    ['Balconies', p.balconies?.toString() ?? null],
    ['Floor', p.floorNumber != null ? floorLabel(p.floorNumber) : null],
    ['Floors in building', p.totalFloors?.toString() ?? null],
    ['Faces', p.facing ?? null],
    ['Parking', p.parkingSpaces ? plural(p.parkingSpaces, 'car') : null],
    ['Built', p.yearBuilt?.toString() ?? null],
    ['Type', p.propertyType?.name ?? null],
    ['Property ID', p.propertyId],
  ];

  const contactButtons = (className?: string) => (
    <div className={cn('grid auto-cols-fr grid-flow-col gap-2', className)}>
      {chat && (
        <WhatsAppLink phone={chat} text={chatText} propertyId={p.id} className={buttonClass('outline')}>
          <WhatsAppIcon className="h-5 w-5 text-[#188a45]" /> WhatsApp
        </WhatsAppLink>
      )}
      {tel && (
        <a href={tel} className={buttonClass('dark')}>
          <Phone className="h-4 w-4" aria-hidden="true" /> {t('Call')}
        </a>
      )}
    </div>
  );

  return (
    <div className="pb-20 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: p.title,
          description: p.shortDescription || undefined,
          url,
          datePosted: p.publishedAt || p.createdAt,
          image: p.images?.map((i) => new URL(i.url, env.siteUrl).href),
          address: p.address || undefined,
          offers: exact
            ? {
                '@type': 'Offer',
                price: String(p.price),
                priceCurrency: 'BDT',
                availability: closed ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
              }
            : undefined,
        })}
      />
      <TrackView propertyId={p.id} />
      <div className="page py-6">
        <Breadcrumb label={t('Breadcrumb')} items={[{ label: t('Home'), href: '/' }, { label: t('Properties'), href: '/properties' }, { label: p.title }]} />
      </div>

      <div className="page grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-12">
          <div>
            {p.images?.length ? (
              <PropertyGallery images={p.images} title={p.title} />
            ) : (
              <div className="aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[16/9]">
                <Elevation property={p} label={t('Drawing. No photo has been added yet')} />
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge className={closed ? 'bg-ink text-surface' : 'bg-pond-light'}>{t(closed === 'sold' ? 'Sold' : closed === 'rented' ? 'Rented' : PURPOSE_LABELS[p.purpose])}</Badge>
              {p.isFeatured && <Badge className="bg-sun-light">{t('Featured')}</Badge>}
              {p.isVerified && (
                <Badge className="bg-pond-light">
                  <BadgeCheck className="h-4 w-4 text-pond" aria-hidden="true" /> {t('Verified')}
                </Badge>
              )}
            </div>
            <h1 className="display mt-3 text-title">{p.title}</h1>
            {(p.address || placeOf(p, t)) && (
              <p className="mt-2 flex items-start gap-1.5 text-lg text-ink-soft">
                <MapPin className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {p.address || placeOf(p, t)}
                  {map && (
                    <a href={map} target="_blank" rel="noopener noreferrer" className="link ml-3 whitespace-nowrap text-base">
                      {t('Open map')}
                    </a>
                  )}
                </span>
              </p>
            )}
            <p className="display mt-5 text-3xl text-pond sm:text-4xl">{t(formatPrice(p.price, p.priceType))}</p>
            <p className="mt-1 text-ink-soft">
              {exact && Number(p.price) >= 1e5 && <span className="mr-3">{t(exact)}</span>}
              {p.priceType === 'NEGOTIABLE' && t(PRICE_TYPE_LABELS.NEGOTIABLE)}
            </p>
          </div>

          <section aria-labelledby="facts">
            <h2 id="facts" className="display text-2xl">
              {t('Key facts')}
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-8 border-t border-line sm:grid-cols-3">
              {facts.map(([label, value]) =>
                value ? (
                  <div key={label} className="border-b border-line py-3">
                    <dt className="text-sm text-ink-soft">{t(label)}</dt>
                    <dd className="text-lg font-semibold">{label === 'Property ID' ? value : t(value)}</dd>
                  </div>
                ) : null
              )}
            </dl>
          </section>

          {!isLand && !!p.totalFloors && (
            <section aria-labelledby="position">
              <h2 id="position" className="display mb-4 text-2xl">
                {t(p.floorNumber != null ? 'Where it sits' : 'The building')}
              </h2>
              <BuildingView totalFloors={p.totalFloors} floorNumber={p.floorNumber} facing={p.facing} />
            </section>
          )}

          {(p.description || p.shortDescription || p.videoUrl) && (
            <section aria-labelledby="about">
              <h2 id="about" className="display text-2xl">
                {t('About this property')}
              </h2>
              <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed">{p.description || p.shortDescription}</p>
              {p.videoUrl && (
                <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('outline', 'md', 'mt-5')}>
                  <Play className="h-4 w-4" aria-hidden="true" /> {t('Watch the video')}
                </a>
              )}
            </section>
          )}

          {!!amenities.length && (
            <section aria-labelledby="amenities">
              <h2 id="amenities" className="display text-2xl">
                {t('Amenities')}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
                {amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2.5">
                    <Check className="h-5 w-5 shrink-0 text-pond" aria-hidden="true" /> {a}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside id="contact" aria-label={t('Contact')} className="scroll-mt-20 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
          <div className="rounded-lg border border-line p-5">
            {closed ? (
              <>
                <h2 className="display text-xl">{t(closed === 'sold' ? 'This property has been sold' : 'This property has been rented')}</h2>
                <p className="mt-2 text-ink-soft">{t('We can call you when something similar is listed.')}</p>
                <ButtonLink href="/contact" className="mt-5 w-full">
                  {t('Tell us what you need')}
                </ButtonLink>
              </>
            ) : (
              <>
                {contactButtons('mb-3 hidden lg:grid')}
                <ContactTabs propertyId={p.id} />
              </>
            )}
          </div>
        </aside>
      </div>

      {!!similar.length && (
        <section aria-labelledby="similar" className="mt-16 bg-mist">
          <div className="page py-14">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="similar" className="display text-title">
                {t('Similar properties')}
              </h2>
              {p.category && (
                <Link href={`/categories/${p.category.slug}`} className="link">
                  {t('See all in {name}', { name: t(p.category.name) })}
                </Link>
              )}
            </div>
            <PropertyGrid properties={similar.slice(0, 3)} />
          </div>
        </section>
      )}

      {!closed && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-surface p-3 lg:hidden">
          <a href="#contact" className={buttonClass('primary', 'md', 'flex-1 px-3')}>
            {t('Book a visit')}
          </a>
          {chat && (
            <WhatsAppLink phone={chat} text={chatText} propertyId={p.id} className={buttonClass('outline', 'md', 'px-3.5')}>
              <WhatsAppIcon className="h-5 w-5 text-[#188a45]" />
              <span className="sr-only">WhatsApp</span>
            </WhatsAppLink>
          )}
          {tel && (
            <a href={tel} className={buttonClass('dark', 'md', 'px-3.5')}>
              <Phone className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{t('Call')}</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
