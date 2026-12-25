import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { InquiryForm, VisitForm } from '@/components/forms/LeadForms';
import { Breadcrumb } from '@/components/ui/Feedback';
import { Badge } from '@/components/ui/Card';
import { formatPrice, buildWhatsAppUrl, propertyWhatsAppText } from '@/lib/utils';
import { TrackView } from './TrackView';
import { SimilarProperties } from './SimilarProperties';

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

async function getProperty(slug: string) {
  const r = await fetch(`${base}/properties/${slug}`, { next: { revalidate: 60 } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Failed to load property');
  const j = await r.json();
  return j.data;
}

async function getContact() {
  try {
    const r = await fetch(`${base}/settings/contact`, { next: { revalidate: 600 } });
    if (!r.ok) return {};
    return (await r.json()).data ?? {};
  } catch {
    return {};
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProperty(params.slug).catch(() => null);
  if (!p) return { title: 'Property Not Found' };
  const title = p.seoTitle ?? `${p.title} | Real Estate`;
  const description = p.seoDescription ?? p.shortDescription ?? `${p.title} in ${p.address ?? 'Bangladesh'}`;
  return {
    title,
    description,
    alternates: { canonical: `${site}/properties/${p.slug}` },
    openGraph: {
      title,
      description,
      url: `${site}/properties/${p.slug}`,
      images: p.seoImage ?? p.images?.[0]?.url ? [{ url: (p.seoImage ?? p.images[0].url) as string }] : undefined,
      type: 'article',
    },
  };
}

export default async function PropertyDetailsPage({ params }: { params: { slug: string } }) {
  const property = await getProperty(params.slug).catch(() => null);
  if (!property) notFound();
  const contact: any = await getContact();
  const waNumber: string | undefined = contact.whatsappNumber ?? contact.phone;
  const waUrl = waNumber
    ? buildWhatsAppUrl(waNumber, propertyWhatsAppText({ title: property.title, propertyId: property.propertyId, url: `${site}/properties/${property.slug}` }))
    : undefined;

  const amenities: string[] = (property.amenities ?? []).map((a: any) => a.amenity?.name ?? a.name).filter(Boolean);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    url: `${site}/properties/${property.slug}`,
    image: property.images?.[0]?.url,
    address: property.address,
    offers: property.price ? { '@type': 'Offer', price: String(property.price), priceCurrency: 'BDT' } : undefined,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackView propertyId={property.id} />
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Properties', href: '/properties' }, { label: property.title }]} />
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <PropertyGallery images={property.images ?? []} title={property.title} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-primary text-white">{property.purpose}</Badge>
              <Badge className="bg-surface text-slate-600">{property.status}</Badge>
              {property.isFeatured && <Badge className="bg-warning text-white">Featured</Badge>}
            </div>
            <h1 className="mt-2 text-2xl font-bold md:text-3xl">{property.title}</h1>
            <p className="mt-1 text-sm text-slate-500">ID: {property.propertyId}{property.address ? ` · ${property.address}` : ''}</p>
            <p className="mt-2 text-2xl font-bold text-primary">{formatPrice(property.price)}</p>
          </div>
          {property.description && (
            <section aria-labelledby="desc-h">
              <h2 id="desc-h" className="text-lg font-semibold">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{property.description}</p>
            </section>
          )}
          {!!amenities.length && (
            <section aria-labelledby="am-h">
              <h2 id="am-h" className="text-lg font-semibold">Amenities</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {amenities.map((a) => (
                  <li key={a} className="rounded-full bg-surface px-3 py-1 text-sm">{a}</li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="sim-h">
            <h2 id="sim-h" className="text-lg font-semibold">Similar Properties</h2>
            <div className="mt-3"><SimilarProperties slug={property.slug} /></div>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-border bg-white p-4">
            <h2 className="font-semibold">Contact</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {waUrl && <a href={waUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#25d366] px-3 py-2 text-center text-sm font-semibold text-white">WhatsApp</a>}
              {contact.phone && <a href={`tel:${contact.phone}`} className="rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-white">Call Now</a>}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-white p-4">
            <h2 className="font-semibold">Send Inquiry</h2>
            <div className="mt-3"><InquiryForm propertyId={property.id} /></div>
          </div>
          <div className="rounded-xl border border-border bg-white p-4">
            <h2 className="font-semibold">Book a Visit</h2>
            <div className="mt-3"><VisitForm propertyId={property.id} /></div>
          </div>
        </aside>
      </div>
      {/* sticky mobile contact bar */}
      {(waUrl || contact.phone) && (
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-px bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.08)] lg:hidden">
          {waUrl ? <a href={waUrl} target="_blank" rel="noopener noreferrer" className="bg-[#25d366] py-3 text-center text-sm font-semibold text-white">WhatsApp</a> : <span />}
          {contact.phone ? <a href={`tel:${contact.phone}`} className="bg-primary py-3 text-center text-sm font-semibold text-white">Call Now</a> : <span />}
        </div>
      )}
    </div>
  );
}
