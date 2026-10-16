import type { ReactNode } from "react";
import { PublicNavbar } from "@/components/layout/public-navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </>
  );
}
