'use client';

import Link from 'next/link';

const LINKS = [
  { label: 'Divisions', href: '/admin/dashboard/locations/divisions' },
  { label: 'Districts', href: '/admin/dashboard/locations/districts' },
  { label: 'Upazilas', href: '/admin/dashboard/locations/upazilas' },
  { label: 'Areas', href: '/admin/dashboard/locations/areas' },
];

export default function LocationsIndexPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Locations</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-xl border border-border bg-white p-5 hover:border-primary">
            <p className="font-semibold">{l.label}</p>
            <p className="text-sm text-primary">Manage →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
