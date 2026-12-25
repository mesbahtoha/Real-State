import type { Metadata } from 'next';
import { InquiryForm } from '@/components/forms/LeadForms';
import { WhatsAppLink } from '@/components/layout/WhatsAppLink';
import { PageIntro } from '@/components/ui/Feedback';
import { getT } from '@/i18n/server';
import { pageMetadata } from '@/lib/metadata';
import { getSettings, getSocialLinks } from '@/lib/server-api';
import { formatPhone, phoneHref } from '@/lib/utils';

export const revalidate = 300;
export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata('contact', '/contact', { title: 'Contact', description: 'Call, message or write to us about a property.' });

export default async function ContactPage() {
  const t = await getT();
  const [s, social] = await Promise.all([getSettings(), getSocialLinks()]);
  return (
    <>
      <PageIntro title={t('Contact us')}>{t('Tell us the area, size and budget you have in mind, or ask about a listing.')}</PageIntro>
      <div className="page grid gap-12 py-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <dl className="self-start border-t border-line [&>div]:border-b [&>div]:border-line [&>div]:py-4 [&_dd]:text-lg [&_dd]:font-semibold [&_dt]:text-sm [&_dt]:text-ink-soft">
          {s.phone && (
            <div>
              <dt>{t('Phone')}</dt>
              <dd>
                <a className="link" href={phoneHref(s.phone)}>
                  {formatPhone(s.phone)}
                </a>
              </dd>
            </div>
          )}
          {s.whatsappNumber && (
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <WhatsAppLink phone={s.whatsappNumber} text={t('Hello, I am looking for a property.')} className="link">
                  {formatPhone(s.whatsappNumber)}
                </WhatsAppLink>
              </dd>
            </div>
          )}
          {s.email && (
            <div>
              <dt>{t('Email')}</dt>
              <dd>
                <a className="link break-all" href={`mailto:${s.email}`}>
                  {s.email}
                </a>
              </dd>
            </div>
          )}
          {s.address && (
            <div>
              <dt>{t('Office')}</dt>
              <dd>{t(s.address)}</dd>
            </div>
          )}
          {s.openingHours && (
            <div>
              <dt>{t('Open')}</dt>
              <dd>{t(s.openingHours)}</dd>
            </div>
          )}
          {!!social.length && (
            <div>
              <dt>{t('Follow us')}</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1">
                {social.map((x) => (
                  <a key={x.id} href={x.url} target="_blank" rel="noopener noreferrer" className="link capitalize">
                    {t(x.platform)}
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>
        <section aria-labelledby="write" className="rounded-lg bg-mist p-6 sm:p-8">
          <h2 id="write" className="display mb-5 text-2xl">
            {t('Send a message')}
          </h2>
          <InquiryForm />
        </section>
      </div>
    </>
  );
}
