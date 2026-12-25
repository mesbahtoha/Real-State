import { redirect } from 'next/navigation';

/** Mistyped admin addresses lead to the overview. */
export default function UnknownAdminPage() {
  redirect('/admin/dashboard');
}
