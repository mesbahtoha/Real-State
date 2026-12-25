'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { mediaService } from '@/services/cms.service';
import { apiErrorMessage } from '@/lib/axios';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/Feedback';

export default function AdminMediaPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['admin-media', page], queryFn: () => mediaService.adminList(page, 24) });
  const [files, setFiles] = useState<FileList | null>(null);
  const upload = useMutation({
    mutationFn: () => mediaService.upload(Array.from(files ?? [])),
    onSuccess: () => {
      toast.success('Uploaded');
      setFiles(null);
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => mediaService.remove(id),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Media Library</h1>
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center">
        <label htmlFor="media-files" className="text-sm font-medium">Upload files</label>
        <input id="media-files" type="file" multiple accept="image/*" onChange={(e) => setFiles(e.target.files)} className="text-sm" />
        <Button disabled={!files?.length} loading={upload.isPending} onClick={() => upload.mutate()}>Upload</Button>
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load media." onRetry={() => query.refetch()} />}
      {query.data && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {query.data.data.map((m: any) => (
              <div key={m.id} className="overflow-hidden rounded-xl border border-border bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.name} className="aspect-square w-full object-cover" loading="lazy" />
                <div className="space-y-1 p-2">
                  <p className="truncate text-xs font-medium">{m.name}</p>
                  <div className="flex gap-1">
                    <button className="rounded-md border border-border px-2 py-0.5 text-xs" onClick={() => { navigator.clipboard.writeText(m.url); toast.success('URL copied'); }}>Copy URL</button>
                    <button className="rounded-md border border-red-200 px-2 py-0.5 text-xs text-danger" onClick={() => { if (confirm('Delete this media?')) remove.mutate(m.id); }}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {!query.data.data.length && <p className="text-sm text-slate-500">No media yet.</p>}
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm">Page {page}</span>
            <Button variant="outline" size="sm" disabled={page >= (query.data.meta?.totalPages ?? 1)} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </>
      )}
    </div>
  );
}
