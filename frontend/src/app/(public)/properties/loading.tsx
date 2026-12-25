import { Skeleton } from '@/components/ui/Card';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-8" aria-label="Loading">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/3]" />
        ))}
      </div>
    </div>
  );
}
