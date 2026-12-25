import { redirect } from 'next/navigation';

/** Short address for one area; the results page does the work. */
export default async function AreaPage({ params }: { params: Promise<{ district: string; area: string }> }) {
  const { district, area } = await params;
  redirect(`/properties?${new URLSearchParams({ district, area })}`);
}
