'use client';

import { useId, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Images, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { SmartImage } from '@/components/ui/SmartImage';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { prepareImage } from '@/lib/image';
import { mediaService } from '@/services/cms.service';
import { QueryView } from './AdminKit';
import { IMAGE_TYPES } from './PhotoDrop';

/** One picture on a form: upload a new one, or pick one that is already in Media. */
export function ImageField({ label, hint, error, value, onChange }: { label: string; hint?: string; error?: string; value: string; onChange: (url: string) => void }) {
  const t = useT();
  const name = t(label).toLowerCase();
  const id = useId();
  const qc = useQueryClient();
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [browsing, setBrowsing] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    try {
      const [saved] = await mediaService.upload([await prepareImage(file)]);
      onChange(saved.url);
      setBrowsing(false);
      await qc.invalidateQueries({ queryKey: ['admin-media'] });
    } catch (e) {
      toast.error(t(apiErrorMessage(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-1.5 text-sm font-semibold">
        {t(label)}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md border border-line bg-mist-deep">
            <SmartImage src={value} alt={t('Current {name}', { name })} fill sizes="112px" className="object-contain" />
          </div>
        )}
        <input
          ref={picker}
          type="file"
          accept={IMAGE_TYPES.join()}
          className="sr-only"
          tabIndex={-1}
          aria-label={t('Upload {name}', { name })}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void upload(file);
          }}
        />
        <Button variant="outline" size="sm" loading={busy} onClick={() => picker.current?.click()}>
          {!busy && <Upload className="h-4 w-4" aria-hidden="true" />} {t(busy ? 'Uploading' : value ? 'Replace' : 'Upload image')}
        </Button>
        <Button variant="ghost" size="sm" aria-expanded={browsing} onClick={() => setBrowsing(!browsing)}>
          <Images className="h-4 w-4" aria-hidden="true" /> {t('Choose from Media')}
        </Button>
        {value && (
          <Button variant="ghost" size="sm" className="text-flame" aria-label={t('Remove {name}', { name })} onClick={() => onChange('')}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
      {browsing && (
        <Library
          onPick={(url) => {
            onChange(url);
            setBrowsing(false);
          }}
        />
      )}
      {(error || hint) && (
        <p role={error ? 'alert' : undefined} className={`mt-1.5 text-sm ${error ? 'text-flame' : 'text-ink-soft'}`}>
          {t(error ?? hint ?? '')}
        </p>
      )}
    </div>
  );
}

function Library({ onPick }: { onPick: (url: string) => void }) {
  const t = useT();
  const query = useQuery({ queryKey: ['admin-media', 'latest'], queryFn: () => mediaService.adminList(1, 48) });
  return (
    <div className="mt-3 max-h-56 overflow-y-auto rounded-md border border-line p-2">
      <QueryView query={query}>
        {({ data }) =>
          data.length ? (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {data.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick(m.url)} aria-label={t('Use {name}', { name: m.name })} className="relative block aspect-[4/3] w-full overflow-hidden rounded bg-mist-deep hover:ring-[3px] hover:ring-sun">
                    <SmartImage src={m.url} alt="" fill sizes="130px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-center text-ink-soft">{t('Nothing in Media yet. Upload an image instead.')}</p>
          )
        }
      </QueryView>
    </div>
  );
}
