'use client';

import { useRef, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { AdminHeading, Pager, QueryView } from '@/components/admin/AdminKit';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { apiErrorMessage } from '@/lib/axios';
import { prepareImage } from '@/lib/image';
import { plural } from '@/lib/utils';
import { mediaService } from '@/services/cms.service';
import type { MediaItem } from '@/types/settings';

export default function MediaAdminPage() {
  const qc = useQueryClient();
  const picker = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<MediaItem | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const query = useQuery({ queryKey: ['admin-media', page], queryFn: () => mediaService.adminList(page), placeholderData: keepPreviousData });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin-media'] });

  const upload = async (files: File[]) => {
    let done = 0;
    try {
      // One request per file keeps each within the size limit of serverless hosts.
      for (const file of files) {
        setProgress(`Uploading ${done + 1} of ${files.length}`);
        await mediaService.upload([await prepareImage(file)]);
        done++;
      }
      toast.success(`Uploaded ${plural(done, 'image')}`);
    } catch (e) {
      toast.error(`${done ? `Uploaded ${done} of ${files.length}. ` : ''}${apiErrorMessage(e)}`);
    } finally {
      setProgress(null);
      if (picker.current) picker.current.value = '';
      await refresh();
    }
  };
  const remove = useMutation({
    mutationFn: (m: MediaItem) => mediaService.remove(m.id),
    onSuccess: () => {
      toast.success('Deleted image');
      return refresh();
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
    onSettled: () => setDeleting(null),
  });

  return (
    <>
      <AdminHeading title="Media" description="Images for categories, your logo and sharing previews. Listing photos are added on the listing itself.">
        <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" tabIndex={-1} aria-label="Choose images" onChange={(e) => e.target.files?.length && upload(Array.from(e.target.files))} />
        <Button loading={!!progress} onClick={() => picker.current?.click()}>
          {!progress && <Upload className="h-4 w-4" aria-hidden="true" />} {progress ?? 'Upload images'}
        </Button>
      </AdminHeading>
      <QueryView query={query}>
        {({ data, meta }) =>
          data.length ? (
            <>
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
                {data.map((m) => (
                  <li key={m.id} className="overflow-hidden rounded-lg border border-line bg-white">
                    <div className="relative aspect-[4/3] bg-mist-deep">
                      <SmartImage src={m.url} alt={m.name} fill sizes="260px" className="object-contain" />
                    </div>
                    <p className="truncate px-3 pt-2 text-sm" title={m.name}>
                      {m.name}
                    </p>
                    <div className="flex justify-between p-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          navigator.clipboard.writeText(m.url).then(
                            () => toast.success('Copied address'),
                            () => toast.error('Your browser blocked copying')
                          )
                        }
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" /> Copy address
                      </Button>
                      <Button variant="ghost" size="sm" className="text-flame" aria-label={`Delete ${m.name}`} onClick={() => setDeleting(m)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
              <Pager meta={meta} onChange={setPage} />
            </>
          ) : (
            <EmptyState title="No images yet" description="Upload JPEG, PNG or WebP files. Large photos are made smaller for you." />
          )
        }
      </QueryView>
      <ConfirmDialog
        open={!!deleting}
        danger
        title="Delete image"
        description="Any page that uses this image will lose it. This cannot be undone."
        confirmLabel="Delete image"
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </>
  );
}
