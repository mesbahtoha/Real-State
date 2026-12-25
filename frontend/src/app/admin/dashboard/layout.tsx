'use client';

import { Providers } from '@/app/providers';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AdminSidebar, AdminHeader, AdminMobileDrawer } from '@/components/admin/AdminChrome';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <AdminGuard>
        <div className="flex min-h-screen flex-col">
          <AdminHeader />
          <AdminMobileDrawer />
          <div className="flex flex-1">
            <AdminSidebar />
            <main className="min-w-0 flex-1 bg-surface p-4 md:p-6">{children}</main>
          </div>
        </div>
      </AdminGuard>
    </Providers>
  );
}
