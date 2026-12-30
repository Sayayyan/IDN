import type { ReactNode } from "react";
import { LandingNavbar } from "@/components/layout/landing-navbar";
import { getCurrentUser } from "@/services/server";

export default async function LandingLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  const dashboardHref = user ? (user.role === "admin" ? "/admin" : "/dashboard") : null;

  return (
    <>
      <LandingNavbar dashboardHref={dashboardHref} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </>
  );
}
