import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { UserSidebar } from "@/components/layout/user-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AppTopbar } from "@/components/layout/app-topbar";
import { getCurrentUser } from "@/services/server";

/**
 * Shared shell for pages both guests and authenticated users can open
 * (journey details, country pages, scenarios). Logged-in visitors get the
 * full app shell (sidebar + topbar + mobile nav) so navigation state is
 * preserved; guests get the public navbar. Users with incomplete
 * onboarding are sent to finish it first.
 */
export default async function PublicLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (user) {
    if (user.role === "user" && !user.profile?.onboardingCompleted) {
      redirect("/onboarding");
    }
    return (
      <div className="min-h-screen bg-bg">
        <UserSidebar />
        <AppTopbar name={user.name} email={user.email} />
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

  return (
    <>
      <PublicNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </>
  );
}
