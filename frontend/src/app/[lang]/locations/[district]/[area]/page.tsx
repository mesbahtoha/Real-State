import { redirect } from 'next/navigation';
import { localHref } from '@/i18n/core';
import { getLang } from '@/i18n/server';

/** Short address for one area; the results page does the work. */
export default async function AreaPage({ params }: { params: Promise<{ district: string; area: string }> }) {
  const { district, area } = await params;
  redirect(localHref(await getLang(), `/properties?${new URLSearchParams({ district, area })}`));
}
