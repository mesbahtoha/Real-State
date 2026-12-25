import { redirect } from 'next/navigation';

/** The edit screen shows everything about a listing, so it is also its page. */
export default async function PropertyAdminPage({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/admin/dashboard/properties/${(await params).id}/edit`);
}
