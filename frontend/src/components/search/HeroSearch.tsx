'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useLang, useT } from '@/i18n/client';
import { localHref } from '@/i18n/core';
import { PURPOSE_VERBS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { PropertyType } from '@/types/property';
import { PRICE_STEPS } from './options';

export function HeroSearch({ types }: { types: PropertyType[] }) {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const [purpose, setPurpose] = useState<keyof typeof PURPOSE_VERBS>('SALE');

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === 'string' && v.trim()) params.set(k, v.trim());
    router.push(localHref(lang, `/properties?${params}`));
  };

  return (
    <form role="search" aria-label={t('Find a property')} onSubmit={submit} className="rounded-lg bg-surface p-4 shadow-[0_3px_0_rgb(18_48_46/0.14)] sm:p-5">
      <fieldset>
        <legend className="sr-only">{t('I want to')}</legend>
        <div className="grid grid-cols-3 rounded-md bg-mist-deep p-1">
          {(Object.keys(PURPOSE_VERBS) as Array<keyof typeof PURPOSE_VERBS>).map((p) => (
            <label key={p} className={cn('cursor-pointer rounded py-2 text-center font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-pond', p === purpose ? 'bg-ink text-surface' : 'text-ink hover:bg-surface/60')}>
              <input type="radio" name="purpose" value={p} checked={p === purpose} onChange={() => setPurpose(p)} className="sr-only" />
              {t(PURPOSE_VERBS[p])}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input label="Area or district" name="search" placeholder="Banani, Khulshi, Sylhet…" autoComplete="off" />
        </div>
        <Select label="Type" name="propertyType" placeholder="Any type" options={types.map((x) => ({ label: x.name, value: x.slug }))} />
        {/* Remounts with the purpose, because rent and sale prices are on different scales. */}
        <Select key={purpose} label="Price up to" name="maxPrice" placeholder="Any price" options={PRICE_STEPS[purpose]} />
      </div>
      <Button type="submit" size="lg" className="mt-4 w-full">
        <Search className="h-5 w-5" aria-hidden="true" /> {t('Search properties')}
      </Button>
    </form>
  );
}
