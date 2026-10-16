import type { ReactNode } from "react";
import { UserSidebar } from "@/components/layout/user-sidebar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <UserSidebar />
      <div className="min-h-screen lg:pl-64">
        <main id="main-content" className="flex min-h-screen w-full flex-col px-4 pb-8 pt-24 sm:px-6 lg:px-8 lg:pt-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
