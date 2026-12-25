'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { SmartImage } from '@/components/ui/SmartImage';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { propertyService } from '@/services/property.service';
import type { PropertyImage } from '@/types/property';

/** Photos already on the listing. Each change is saved right away. */
export function ImageManager({ propertyId, images, onChange }: { propertyId: string; images: PropertyImage[]; onChange: (images: PropertyImage[]) => void }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<PropertyImage | null>(null);

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      onChange((await propertyService.adminGet(propertyId)).images ?? []);
      toast.success(done);
    } catch (e) {
      toast.error(t(apiErrorMessage(e)));
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };
  const move = (from: number, to: number) => {
    const next = [...images];
    next.splice(to, 0, ...next.splice(from, 1));
    return run(() => propertyService.reorderImages(propertyId, next.map((img, sortOrder) => ({ id: img.id, sortOrder }))), t('Moved photo'));
  };

  if (!images.length) return null;
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-busy={busy}>
        {images.map((img, i) => (
          <li key={img.id} className="overflow-hidden rounded-md border border-line">
            <div className="relative aspect-[4/3] bg-mist-deep">
              <SmartImage src={img.url} alt={t(img.altText || `Photo ${i + 1}`)} fill sizes="260px" className="object-cover" />
              {img.isPrimary && <span className="absolute left-2 top-2 rounded bg-sun text-onsun px-2 py-0.5 text-sm font-semibold">{t('Cover')}</span>}
            </div>
            <div className="flex justify-between">
              <Button variant="ghost" size="sm" className="px-2.5" aria-label={t(`Move photo ${i + 1} earlier`)} disabled={busy || i === 0} onClick={() => move(i, i - 1)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="ghost" size="sm" className="px-2.5" aria-label={t(`Use photo ${i + 1} as cover`)} title={t('Use as cover')} disabled={busy || img.isPrimary} onClick={() => run(() => propertyService.setPrimaryImage(propertyId, img.id), t('Changed cover'))}>
                <Star className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="ghost" size="sm" className="px-2.5 text-flame" aria-label={t(`Delete photo ${i + 1}`)} disabled={busy} onClick={() => setDeleting(img)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="ghost" size="sm" className="px-2.5" aria-label={t(`Move photo ${i + 1} later`)} disabled={busy || i === images.length - 1} onClick={() => move(i, i + 1)}>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={!!deleting}
        danger
        title="Delete photo"
        description="Delete this photo from the listing? This cannot be undone."
        confirmLabel="Delete photo"
        loading={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && run(() => propertyService.deleteImage(propertyId, deleting.id), t('Deleted photo'))}
      />
    </>
  );
}
