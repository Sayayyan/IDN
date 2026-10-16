import type { ReactNode } from "react";
import { UserSidebar } from "@/components/layout/user-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <UserSidebar />
      <div className="min-h-screen lg:pl-64">
        <main
          id="main-content"
          className="flex min-h-screen w-full flex-col px-4 pb-28 pt-16 sm:px-6 lg:px-8 lg:pb-10 lg:pt-10 xl:px-10"
        >
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
