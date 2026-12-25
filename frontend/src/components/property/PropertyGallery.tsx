'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PropertyImage } from '@/types/property';

export function PropertyGallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  if (!images.length) {
    return <div className="flex aspect-video items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-400">No images</div>;
  }
  const current = images[index];
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + images.length) % images.length);

  return (
    <>
      <div className="space-y-3">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-100">
          <Image
            src={current.url}
            alt={current.altText ?? title}
            fill
            sizes="(max-width: 1024px) 100vw, 70vw"
            className="object-cover"
            priority
          />
          {images.length > 1 && (
            <>
              <button aria-label="Previous image" onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button aria-label="Next image" onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white">
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <button aria-label="View fullscreen" onClick={() => setFullscreen(true)} className="absolute bottom-2 right-2 rounded-full bg-white/90 p-2 shadow hover:bg-white">
            <Expand className="h-4 w-4" />
          </button>
        </div>
        {images.length > 1 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist" aria-label="Property images">
            {images.map((img, i) => (
              <button
                key={img.id}
                role="tab"
                aria-selected={i === index}
                aria-label={`Image ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn('relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2', i === index ? 'border-primary' : 'border-transparent')}
              >
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
      {fullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label="Image viewer" onClick={() => setFullscreen(false)}>
          <div className="relative h-[85vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={current.url} alt={current.altText ?? title} fill sizes="100vw" className="object-contain" />
            <div className="absolute inset-x-0 top-1/2 flex justify-between">
              <button aria-label="Previous image" onClick={() => go(-1)} className="rounded-full bg-white/90 p-2"><ChevronLeft className="h-5 w-5" /></button>
              <button aria-label="Next image" onClick={() => go(1)} className="rounded-full bg-white/90 p-2"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <button onClick={() => setFullscreen(false)} className="absolute right-2 top-2 rounded-lg bg-white px-3 py-1 text-sm font-medium">Close</button>
          </div>
        </div>
      )}
    </>
  );
}
