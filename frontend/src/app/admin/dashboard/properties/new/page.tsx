import { AdminHeading } from '@/components/admin/AdminKit';
import { PropertyForm } from '@/components/admin/PropertyForm';

export default function NewPropertyPage() {
  return (
    <>
      <AdminHeading title="Add property" />
      <PropertyForm />
    </>
  );
}
