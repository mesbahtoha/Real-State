'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/components/ui/Link';
import { useLang, useT } from '@/i18n/client';
import { localHref } from '@/i18n/core';
import { cn } from '@/lib/utils';
import type { Category } from '@/types/property';
import type { Neighborhood, Zone } from './neighborhood';

const ZONES: Zone[] = ['residential', 'commercial', 'luxury', 'land'];

/**
 * A small Dhaka block in 3D. Each part stands for a listing category and links to it.
 * The labels are ordinary links, so everything works without a mouse or WebGL.
 */
export function NeighborhoodScene({ categories }: { categories: Category[] }) {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const model = useRef<Neighborhood | null>(null);
  const labels = useRef<Partial<Record<Zone, HTMLAnchorElement | null>>>({});
  const [active, setActive] = useState<Zone | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  const zones = ZONES.flatMap((zone) => {
    const category = categories.find((c) => c.slug === zone);
    return category ? [{ zone, category }] : [];
  });
  const linked = zones.map((z) => z.zone).join();

  useEffect(() => {
    let cancelled = false;
    const isLinked = (zone: Zone) => linked.split(',').includes(zone);
    // Three.js is loaded only here, after the page is already readable.
    import('./neighborhood')
      .then(({ createNeighborhood }) => {
        if (cancelled || !canvas.current) return;
        model.current = createNeighborhood(canvas.current, {
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onHover: (zone) => setActive(zone && isLinked(zone) ? zone : null),
          onSelect: (zone) => isLinked(zone) && router.push(localHref(lang, `/categories/${zone}`)),
          onLayout: (positions) => {
            setState('ready');
            for (const zone of ZONES) {
              const el = labels.current[zone];
              if (el) el.style.transform = `translate(-50%, -100%) translate(${positions[zone].x.toFixed(1)}px, ${positions[zone].y.toFixed(1)}px)`;
            }
          },
        });
      })
      .catch(() => !cancelled && setState('unavailable'));
    return () => {
      cancelled = true;
      model.current?.dispose();
      model.current = null;
    };
  }, [linked, router, lang]);

  useEffect(() => model.current?.setActive(active), [active, state]);

  return (
    <div className="relative h-full w-full" data-scene={state}>
      {state !== 'unavailable' && (
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      )}
      <nav
        aria-label={t('Browse by category')}
        className={cn(state === 'unavailable' && 'flex h-full flex-wrap content-center justify-center gap-3 p-6')}
      >
        {zones.map(({ zone, category }) => (
          <Link
            key={zone}
            ref={(el) => {
              labels.current[zone] = el;
            }}
            href={`/categories/${category.slug}`}
            onPointerEnter={() => setActive(zone)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(zone)}
            onBlur={() => setActive(null)}
            className={cn(
              'flex items-baseline gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold shadow-[0_2px_0_rgb(18_48_46/0.18)] transition-colors',
              active === zone ? 'bg-sun text-onsun' : 'bg-surface text-ink',
              state !== 'unavailable' && 'absolute left-0 top-0',
              state === 'loading' && 'opacity-0'
            )}
          >
            {t(category.name)}
            <span className={cn('font-normal', active !== zone && 'text-ink-soft')}>{t(String(category._count?.properties ?? 0))}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
