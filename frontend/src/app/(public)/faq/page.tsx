import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'FAQ', description: 'Frequently asked questions.' };

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export default async function FaqPage() {
  let items: any[] = [];
  try {
    const r = await fetch(`${base}/faqs`, { next: { revalidate: 600 } });
    if (r.ok) items = (await r.json()).data ?? [];
  } catch {
    items = [];
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Frequently Asked Questions</h1>
      <div className="mt-6 space-y-2">
        {items.map((f: any) => (
          <details key={f.id} className="rounded-xl border border-border bg-white p-4">
            <summary className="cursor-pointer font-medium">{f.question}</summary>
            <p className="mt-2 text-sm text-slate-600">{f.answer}</p>
          </details>
        ))}
        {!items.length && <p className="text-sm text-slate-500">No FAQs yet.</p>}
      </div>
    </div>
  );
}
