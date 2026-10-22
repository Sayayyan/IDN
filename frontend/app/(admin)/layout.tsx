import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { requireAdmin } from "@/services/server";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-bg">
      <AdminSidebar />
      <AdminTopbar name={user.name} email={user.email} />
      <div className="min-h-screen lg:pl-60">
        <main id="main-content" className="flex min-h-screen w-full flex-col px-4 pb-8 pt-24 sm:px-6 lg:px-8 lg:pt-20 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
