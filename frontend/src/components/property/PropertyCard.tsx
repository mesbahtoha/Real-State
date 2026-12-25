import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { PURPOSE_LABELS } from '@/lib/constants';
import { cn, floorLabel, formatArea, formatPrice } from '@/lib/utils';
import type { Property } from '@/types/property';
import { Elevation } from './Elevation';

const PURPOSE_COLORS = { SALE: 'bg-white text-ink', RENT: 'bg-pond text-white', LEASE: 'bg-jarul text-white' } as const;

/** "Banani, Dhaka" when the area is known, otherwise the typed address. */
export function placeOf(p: Property): string | null {
  const district = p.area?.upazila?.district?.name;
  if (p.area) return district && district !== p.area.name ? `${p.area.name}, ${district}` : p.area.name;
  return p.address ?? null;
}

export function PropertyCard({ property: p, large, priority }: { property: Property; large?: boolean; priority?: boolean }) {
  const image = p.images?.[0];
  const closed = p.status === 'SOLD' ? 'Sold' : p.status === 'RENTED' ? 'Rented' : null;
  const facts = [
    p.bedrooms ? `${p.bedrooms} bed` : null,
    p.bathrooms ? `${p.bathrooms} bath` : null,
    formatArea(p.areaSqft),
    p.floorNumber != null ? floorLabel(p.floorNumber) : null,
  ].filter(Boolean);

  return (
    <article className={cn('group relative flex flex-col', large && 'h-full')}>
      <div className={cn('relative aspect-[4/3] overflow-hidden rounded-md bg-mist-deep', large && 'lg:aspect-auto lg:min-h-0 lg:flex-1')}>
        {image ? (
          <SmartImage
            src={image.url}
            alt={image.altText || ''}
            fill
            priority={priority}
            sizes={large ? '(max-width: 1024px) 100vw, 640px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px'}
            className={cn('object-cover', closed && 'grayscale')}
          />
        ) : (
          <Elevation property={p} className={cn('absolute inset-0', closed && 'grayscale')} />
        )}
        <span className={cn('absolute left-3 top-3 rounded px-2 py-0.5 text-sm font-semibold', closed ? 'bg-ink text-white' : PURPOSE_COLORS[p.purpose])}>
          {closed ?? PURPOSE_LABELS[p.purpose]}
        </span>
      </div>
      <div className="pt-3.5">
        <p className={cn('display leading-tight', large ? 'text-2xl sm:text-3xl' : 'text-xl')}>{formatPrice(p.price, p.priceType)}</p>
        <h3 className={cn('mt-1 font-semibold leading-snug', large && 'text-lg')}>
          {/* The link covers the whole card but its name is just the title. */}
          <Link href={`/properties/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-pond group-hover:underline-offset-4">
            {p.title}
          </Link>
          {p.isVerified && (
            <span title="Verified listing">
              <BadgeCheck className="ml-1.5 inline h-[1.1em] w-[1.1em] align-[-0.15em] text-pond" aria-hidden="true" />
              <span className="sr-only">Verified listing</span>
            </span>
          )}
        </h3>
        {placeOf(p) && <p className="mt-0.5 line-clamp-1 text-ink-soft">{placeOf(p)}</p>}
        {!!facts.length && (
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-ink-soft">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function PropertyGrid({ properties, className }: { properties: Property[]; className?: string }) {
  return (
    <div className={cn('grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  );
}
