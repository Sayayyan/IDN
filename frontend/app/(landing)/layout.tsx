import type { ReactNode } from "react";
import { LandingNavbar } from "@/components/layout/landing-navbar";

export default function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <LandingNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </>
  );
}
