import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { UserSidebar } from "@/components/layout/user-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AppTopbar } from "@/components/layout/app-topbar";
import { getCurrentUser } from "@/services/server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "user" && !user.profile?.onboardingCompleted) {
    redirect("/onboarding");
  }
  const onboardingIncomplete =
    !!user && user.role === "user" && !user.profile?.onboardingCompleted;

  return (
    <div className="min-h-screen bg-bg">
      <UserSidebar locked={onboardingIncomplete} />
      <AppTopbar
        name={user?.name ?? ""}
        email={user?.email ?? ""}
        locked={onboardingIncomplete}
      />
      <div className="min-h-screen lg:pl-64">
        <main
          id="main-content"
          className="flex min-h-screen w-full flex-col px-4 pb-28 pt-16 sm:px-6 lg:px-8 lg:pb-10 lg:pt-10 xl:px-10"
        >
          {children}
        </main>
      </div>
      <MobileNav locked={onboardingIncomplete} />
    </div>
  );
}
