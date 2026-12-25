'use client';

import type { ReactNode } from 'react';
import { useSitePath } from '@/hooks/useSitePath';
import { useT } from '@/i18n/client';
import { leadService } from '@/services/lead.service';
import { buildWhatsAppUrl } from '@/lib/utils';

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5-.3.6-.6.8-.4 1.1.7 1.2 1.6 2 2.8 2.6.3.2.5.1.7-.1l.8-.9c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.4 0 .1 0 .4-.4 1.4Z" />
    </svg>
  );
}

/** Opens a WhatsApp chat and records the click, so admins can see which listings start chats. */
export function WhatsAppLink({ phone, text, propertyId, className, children }: { phone: string; text: string; propertyId?: string; className?: string; children: ReactNode }) {
  return (
    <a href={buildWhatsAppUrl(phone, text)} target="_blank" rel="noopener noreferrer" onClick={() => void leadService.whatsappClick(propertyId)} className={className}>
      {children}
    </a>
  );
}

export function FloatingWhatsApp({ phone }: { phone: string }) {
  const t = useT();
  const path = useSitePath();
  // Listing pages have their own contact bar in the same corner.
  if (/^\/properties\/./.test(path)) return null;
  return (
    <aside aria-label={t('Chat')}>
      <WhatsAppLink phone={phone} text={t('Hello, I am looking for a property.')} className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lg hover:bg-[#188a45]">
        <WhatsAppIcon className="h-7 w-7" />
        <span className="sr-only">{t('Chat on WhatsApp')}</span>
      </WhatsAppLink>
    </aside>
  );
}
