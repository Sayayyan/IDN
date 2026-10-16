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
  // "Home" for a signed-in user is the dashboard, not the landing page.
  const [homeHref, setHomeHref] = useState("/");
  useEffect(() => {
    fetch("/api/auth/me", { method: "GET" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) setHomeHref("/dashboard");
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Terjadi kesalahan" : "Something went wrong"}</h1>
      <p className="max-w-md text-text-muted">
        {isId ? "Terjadi kesalahan yang tidak terduga. Anda dapat mencoba lagi atau kembali ke beranda." : "An unexpected error occurred. You can try again, or return to the home page."}
      </p>
      <div className="mt-2 flex gap-3">
        <Button onClick={reset}>{isId ? "Coba lagi" : "Try again"}</Button>
        <Link href={homeHref}>
          <Button variant="outline">{isId ? "Kembali ke beranda" : "Back home"}</Button>
        </Link>
      </div>
    </div>
  );
}
