import { PropertiesTable } from '@/components/admin/PropertiesTable';
import { STATUS_LABELS } from '@/lib/constants';

export default async function PropertiesAdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <PropertiesTable key={status} initialStatus={status && status in STATUS_LABELS ? status : ''} />;
}
