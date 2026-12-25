import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">The page you are looking for does not exist.</p>
      <div className="mt-4 flex justify-center gap-2">
        <Link href="/"><Button>Go Home</Button></Link>
        <Link href="/properties"><Button variant="outline">Browse Properties</Button></Link>
      </div>
    </div>
  );
}
