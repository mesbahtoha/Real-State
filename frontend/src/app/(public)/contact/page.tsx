import type { Metadata } from 'next';
import { InquiryForm } from '@/components/forms/LeadForms';

export const metadata: Metadata = { title: 'Contact', description: 'Contact us for property inquiries.' };

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export default async function ContactPage() {
  let contact: any = {};
  let social: any[] = [];
  try {
    const [c, s] = await Promise.all([
      fetch(`${base}/settings/contact`, { next: { revalidate: 600 } }),
      fetch(`${base}/social-links`, { next: { revalidate: 600 } }),
    ]);
    if (c.ok) contact = (await c.json()).data ?? {};
    if (s.ok) social = (await s.json()).data ?? [];
  } catch {
    /* ignore */
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-bold">Contact</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border bg-white p-5">
          <h2 className="font-semibold">Reach us</h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {contact.phone && <li>Phone: <a className="text-primary" href={`tel:${contact.phone}`}>{contact.phone}</a></li>}
            {contact.whatsappNumber && <li>WhatsApp: <a className="text-primary" target="_blank" rel="noreferrer" href={`https://wa.me/${String(contact.whatsappNumber).replace(/\D/g, '')}`}>{contact.whatsappNumber}</a></li>}
            {contact.email && <li>Email: <a className="text-primary" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.address && <li>Address: {contact.address}</li>}
            {contact.openingHours && <li>Hours: {contact.openingHours}</li>}
          </ul>
          {!!social.length && (
            <div className="flex flex-wrap gap-2 pt-2">
              {social.map((s: any) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-border px-3 py-1 text-sm hover:border-primary">{s.platform}</a>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="font-semibold">Send a message</h2>
          <div className="mt-3"><InquiryForm /></div>
        </div>
      </div>
    </div>
  );
}
