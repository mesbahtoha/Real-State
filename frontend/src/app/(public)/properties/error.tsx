'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-xl font-bold">Unable to load properties</h1>
      <p className="mt-2 text-sm text-slate-500">Something went wrong. Please try again.</p>
      <div className="mt-4 flex justify-center gap-2">
        <Button onClick={reset}>Try Again</Button>
        <Link href="/"><Button variant="outline">Go Home</Button></Link>
      </div>
    </div>
  );
}
