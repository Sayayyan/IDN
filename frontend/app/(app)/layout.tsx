import type { ReactNode } from "react";
import { UserSidebar } from "@/components/layout/user-sidebar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <UserSidebar />
      <div className="lg:pl-64">
        <main id="main-content" className="min-h-screen px-4 pb-12 pt-24 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
