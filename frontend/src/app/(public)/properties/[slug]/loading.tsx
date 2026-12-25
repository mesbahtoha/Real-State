import { Skeleton } from '@/components/ui/Card';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-6" aria-label="Loading property">
      <Skeleton className="aspect-video w-full" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  );
}
