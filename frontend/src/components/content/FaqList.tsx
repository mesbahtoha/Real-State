import { Plus } from 'lucide-react';
import { getT } from '@/i18n/server';
import type { Faq } from '@/types/settings';

export async function FaqList({ items }: { items: Faq[] }) {
  const t = await getT();
  return (
    <div className="border-t border-ink/20">
      {items.map((f) => (
        <details key={f.id} className="group border-b border-ink/20">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-semibold hover:text-pond">
            {t(f.question)}
            <Plus className="mt-1 h-5 w-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="max-w-2xl whitespace-pre-line pb-6 text-ink-soft">{t(f.answer)}</p>
        </details>
      ))}
    </div>
  );
}
