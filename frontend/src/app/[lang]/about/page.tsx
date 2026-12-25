import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';
import { PageIntro } from '@/components/ui/Feedback';
import { getT } from '@/i18n/server';
import { pageMetadata } from '@/lib/metadata';
import { getSettings, siteName } from '@/lib/server-api';
import { formatPhone, phoneHref } from '@/lib/utils';

export const revalidate = 300;
export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata('about', '/about', { title: 'About us', description: 'Who we are and how we help you buy, rent and lease property.' });

const STEPS = [
  ['You search or tell us what you need', 'Filter listings yourself, or send a message with your area and budget.'],
  ['You visit', 'Choose a day and time on the listing. We call you to confirm it.'],
  ['You decide', 'Ask for more details or make an offer, and we take it to the owner.'],
];

export default async function AboutPage() {
  const t = await getT();
  const [settings, name] = await Promise.all([getSettings(), siteName()]);
  return (
    <>
      <PageIntro title={t('About {name}', { name })}>{t(settings.siteDescription || 'We help people find flats, houses, land and commercial space across Bangladesh.')}</PageIntro>
      <div className="page grid gap-14 py-14 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="how">
          <h2 id="how" className="display text-title">
            {t('How it works')}
          </h2>
          <ol className="mt-6 space-y-8">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-5">
                <span className="display flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-sun text-onsun text-xl" aria-hidden="true">
                  {t(String(i + 1))}
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{t(title)}</h3>
                  <p className="mt-1 max-w-lg text-ink-soft">{t(text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="office" className="self-start rounded-lg bg-mist p-6">
          <h2 id="office" className="display text-2xl">
            {t('Office')}
          </h2>
          <address className="mt-4 space-y-2 not-italic">
            {settings.address && <p>{t(settings.address)}</p>}
            {settings.openingHours && <p>{t(settings.openingHours)}</p>}
            {settings.phone && (
              <p>
                <a className="link" href={phoneHref(settings.phone)}>
                  {formatPhone(settings.phone)}
                </a>
              </p>
            )}
            {settings.email && (
              <p>
                <a className="link" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </p>
            )}
          </address>
          <ButtonLink href="/contact" className="mt-6">
            {t('Contact us')}
          </ButtonLink>
        </section>
      </div>
    </>
  );
}
