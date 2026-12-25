'use client';

import { useState } from 'react';
import { ImagePlus, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/utils';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** A large area to click, tap or drop photos on. */
export function PhotoDrop({ label, hint, busy, onFiles }: { label: string; hint?: string; busy?: string | null; onFiles: (files: File[]) => void }) {
  const t = useT();
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    const images = files.filter((f) => IMAGE_TYPES.includes(f.type));
    if (images.length < files.length) toast.error(t('Only JPEG, PNG and WebP photos can be added'));
    if (images.length) onFiles(images);
  };
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!busy) take(e.dataTransfer.files);
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-ink/25 bg-mist px-4 py-8 text-center transition-colors hover:border-pond hover:bg-pond-light focus-within:border-pond focus-within:ring-2 focus-within:ring-pond',
        over && 'border-pond bg-pond-light',
        busy && 'cursor-progress'
      )}
    >
      {busy ? <LoaderCircle className="h-8 w-8 animate-spin text-pond" aria-hidden="true" /> : <ImagePlus className="h-8 w-8 text-pond" aria-hidden="true" />}
      <span className="font-semibold" role={busy ? 'status' : undefined}>
        {t(busy ?? label)}
      </span>
      {hint && !busy && <span className="text-sm text-ink-soft">{t(hint)}</span>}
      <input
        type="file"
        multiple
        aria-label={t(label)}
        accept={IMAGE_TYPES.join()}
        disabled={!!busy}
        className="sr-only"
        onChange={(e) => {
          take(e.target.files);
          // Lets the same file be chosen again after it was removed.
          e.target.value = '';
        }}
      />
    </label>
  );
}
