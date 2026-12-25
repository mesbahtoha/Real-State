// In its own group: a loading screen above [slug] would send "200 OK" before a missing listing can answer 404.
import { Skeleton } from '@/components/ui/Feedback';
import { getT } from '@/i18n/server';

export default async function Loading() {
  const t = await getT();
  return (
    <div role="status">
      <span className="sr-only">{t('Loading properties')}</span>
      <div className="h-44 bg-mist" />
      <div className="page grid gap-10 py-8 lg:grid-cols-[17rem_1fr]">
        <Skeleton className="hidden h-[32rem] lg:block" />
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3]" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
