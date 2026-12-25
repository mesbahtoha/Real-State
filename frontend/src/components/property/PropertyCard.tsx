import Link from 'next/link';
import { BedDouble, Bath, Ruler, MapPin, BadgeCheck } from 'lucide-react';
import Image from 'next/image';
import { Card, Badge } from '@/components/ui/Card';
import { formatPrice } from '@/lib/utils';
import type { Property } from '@/types/property';

export function PropertyCard({ property }: { property: Property }) {
  const img = property.images?.[0]?.url;
  return (
    <Card className="group overflow-hidden">
      <Link href={`/properties/${property.slug}`} className="block" aria-label={property.title}>
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {img ? (
            <Image
              src={img}
              alt={property.images?.[0]?.altText ?? property.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
          )}
          <div className="absolute left-2 top-2 flex gap-1">
            {property.isFeatured && <Badge className="bg-warning text-white">Featured</Badge>}
            <Badge className="bg-primary text-white">{property.purpose === 'SALE' ? 'For Sale' : property.purpose === 'RENT' ? 'For Rent' : 'Lease'}</Badge>
          </div>
          {property.isVerified && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-success">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified
            </span>
          )}
        </div>
        <div className="space-y-2 p-4">
          <p className="text-lg font-bold text-primary">{formatPrice(property.price)}</p>
          <h3 className="line-clamp-1 font-semibold">{property.title}</h3>
          {property.address && (
            <p className="flex items-center gap-1 text-sm text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{property.address}</span>
            </p>
          )}
          <div className="flex items-center gap-4 text-xs text-slate-600">
            {!!property.bedrooms && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5" /> {property.bedrooms} Beds
              </span>
            )}
            {!!property.bathrooms && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5" /> {property.bathrooms} Baths
              </span>
            )}
            {!!property.areaSqft && (
              <span className="inline-flex items-center gap-1">
                <Ruler className="h-3.5 w-3.5" /> {Number(property.areaSqft).toLocaleString()} sqft
              </span>
            )}
          </div>
        </div>
      </Link>
    </Card>
  );
}

export function PropertyGrid({ properties }: { properties: Property[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  );
}
