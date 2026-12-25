import { redirect } from 'next/navigation';

export default function AreaPage({ params }: { params: { district: string; area: string } }) {
  redirect(`/properties?district=${params.district}&area=${params.area}`);
}
