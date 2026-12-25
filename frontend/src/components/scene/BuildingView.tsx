'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/client';
import { parseFacing } from '@/lib/facing';
import { floorLabel } from '@/lib/utils';

const COMPASS = ['N', 'E', 'S', 'W'];

/** Shows which floor a home is on and which way it faces. The caption carries the same facts as text. */
export function BuildingView({
  totalFloors,
  floorNumber,
  facing,
}: {
  totalFloors: number;
  floorNumber?: number | null;
  facing?: string | null;
}) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const marks = useRef<Array<HTMLSpanElement | null>>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let dispose = () => {};
    import('./building')
      .then(({ createBuilding }) => {
        if (cancelled || !canvas.current) return;
        const stage = createBuilding(
          canvas.current,
          { floors: Math.min(totalFloors, 60), floor: floorNumber ?? null, facing: parseFacing(facing) },
          {
            reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            onLayout: (points) =>
              points.forEach((p, i) => {
                const el = marks.current[i];
                if (el) el.style.transform = `translate(-50%, -50%) translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
              }),
          }
        );
        dispose = stage.dispose;
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      dispose();
    };
  }, [totalFloors, floorNumber, facing]);

  const where = t(floorNumber != null ? `${floorLabel(floorNumber)} of a ${totalFloors}-floor building` : `${totalFloors}-floor building`);

  return (
    <figure className="overflow-hidden rounded-lg bg-mist">
      {!failed && (
        <div className="relative h-72 sm:h-96">
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          {COMPASS.map((c, i) => (
            <span
              key={c}
              ref={(el) => {
                marks.current[i] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 font-display text-sm font-semibold text-ink-soft"
            >
              {t(c)}
            </span>
          ))}
        </div>
      )}
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line px-5 py-3 text-sm">
        <span className="font-semibold">
          {where}
          {facing ? t(', facing {direction}', { direction: t(facing).toLowerCase() }) : ''}
        </span>
        {!failed && <span className="text-ink-soft">{t('Drag to look around')}</span>}
      </figcaption>
    </figure>
  );
}
