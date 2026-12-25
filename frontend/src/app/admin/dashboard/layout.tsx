import type { ReactNode } from 'react';
import { AdminHeader, AdminSidebar } from '@/components/admin/AdminChrome';
import { AdminGuard } from '@/components/admin/AdminGuard';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <AdminHeader />
      <div className="flex items-start">
        <AdminSidebar />
        <main className="min-h-[calc(100dvh-3.5rem)] min-w-0 flex-1 bg-mist p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </AdminGuard>
  );
}
