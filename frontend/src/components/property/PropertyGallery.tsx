'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/utils';
import type { PropertyImage } from '@/types/property';

const arrow = 'absolute top-1/2 -translate-y-1/2 rounded-md bg-surface p-2.5 text-ink hover:bg-sun hover:text-onsun';

export function PropertyGallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const many = images.length > 1;
  const current = images[index];
  const go = useCallback((step: number) => setIndex((i) => (i + step + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  // Keep the selected thumbnail in view without moving the page.
  useEffect(() => {
    const box = strip.current;
    const thumb = box?.children[index] as HTMLElement | undefined;
    if (box && thumb) box.scrollTo({ left: thumb.offsetLeft - box.clientWidth / 2 + thumb.clientWidth / 2 });
  }, [index]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!many) return;
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  };
  const alt = (img: PropertyImage, i: number) => (img.altText && t(img.altText)) || `${title}, ${t(`photo ${i + 1} of ${images.length}`)}`;
  const arrows = many && (
    <>
      <button type="button" aria-label={t('Previous photo')} onClick={() => go(-1)} className={cn(arrow, 'left-3')}>
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" aria-label={t('Next photo')} onClick={() => go(1)} className={cn(arrow, 'right-3')}>
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </>
  );

  return (
    <section aria-label={t('Photos')} onKeyDown={onKeyDown}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-mist-deep sm:aspect-[16/10]">
        <SmartImage key={current.id} src={current.url} alt={alt(current, index)} fill priority sizes="(max-width: 1024px) 100vw, 820px" className="object-cover" />
        {arrows}
        <button type="button" onClick={() => setOpen(true)} className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-md bg-surface px-3 py-2 text-sm font-semibold hover:bg-sun hover:text-onsun">
          <Expand className="h-4 w-4" aria-hidden="true" /> {t('Full screen')}
        </button>
      </div>
      {many && (
        <div ref={strip} className="no-scrollbar relative mt-3 flex gap-2 overflow-x-auto p-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              aria-label={t(`Show photo ${i + 1}`)}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn('relative h-16 w-24 shrink-0 overflow-hidden rounded', i === index ? 'ring-[3px] ring-sun' : 'opacity-75 hover:opacity-100')}
            >
              <SmartImage src={img.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label={t('Photos of {title}', { title })} onClose={() => setOpen(false)} className="m-0 h-dvh max-h-none w-screen max-w-none bg-deep p-0">
        {open && (
          <div className="relative h-full w-full">
            <SmartImage src={current.url} alt={alt(current, index)} fill sizes="100vw" className="object-contain" />
            {arrows}
            <button type="button" onClick={() => setOpen(false)} aria-label={t('Close full screen')} className="absolute right-3 top-3 rounded-md bg-surface p-2.5 text-ink hover:bg-sun hover:text-onsun">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </dialog>
      <p className="sr-only" aria-live="polite">
        {t(`Photo ${index + 1} of ${images.length}`)}
      </p>
    </section>
  );
}
