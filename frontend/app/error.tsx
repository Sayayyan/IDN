"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/locale-provider";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useLocale();
  const isId = locale === "id";
  // "Home" for a signed-in user is their own dashboard: admins return to the
  // admin dashboard, learners to the learner dashboard. The landing page is
  // only the fallback for visitors who are not signed in.
  const [role, setRole] = useState<"admin" | "user" | null>(null);
  useEffect(() => {
    fetch("/api/auth", { method: "GET" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data?.role === "admin") setRole("admin");
        else if (json?.data) setRole("user");
      })
      .catch(() => {});
  }, []);

  const homeHref = role === "admin" ? "/admin" : role === "user" ? "/dashboard" : "/";
  const homeLabel =
    role === "admin"
      ? isId
        ? "Kembali ke dasbor admin"
        : "Back to admin dashboard"
      : role === "user"
        ? isId
          ? "Kembali ke dasbor"
          : "Back to dashboard"
        : isId
          ? "Kembali ke beranda"
          : "Back home";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Terjadi kesalahan" : "Something went wrong"}</h1>
      <p className="max-w-md text-text-muted">
        {isId ? "Terjadi kesalahan yang tidak terduga. Kamu dapat mencoba lagi atau kembali ke beranda." : "An unexpected error occurred. You can try again, or return to the home page."}
      </p>
      <div className="mt-2 flex gap-3">
        <Button onClick={reset}>{isId ? "Coba lagi" : "Try again"}</Button>
        <Link href={homeHref}>
          <Button variant="outline">{homeLabel}</Button>
        </Link>
      </div>
    </div>
  );
}
