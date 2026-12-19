import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/services/locale";
import { getCurrentUser } from "@/services/server";

export default async function NotFound() {
  const locale = await getLocale();
  const isId = locale === "id";
  // "Home" for a signed-in user is their own dashboard (admin or learner),
  // never the landing page. A backend failure here must never break the 404
  // page itself.
  const user = await getCurrentUser().catch(() => null);
  const isAdmin = user?.role === "admin";
  const homeHref = user ? (isAdmin ? "/admin" : "/dashboard") : "/";
  const homeLabel = !user
    ? isId
      ? "Kembali ke beranda"
      : "Back home"
    : isAdmin
      ? isId
        ? "Kembali ke dasbor admin"
        : "Back to admin dashboard"
      : isId
        ? "Kembali ke dasbor"
        : "Back to dashboard";

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-heading text-6xl font-semibold text-primary">404</p>
      <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Halaman tidak ditemukan" : "Page not found"}</h1>
      <p className="max-w-md text-text-muted">
        {isId ? "Halaman yang kamu cari tidak tersedia atau mungkin telah dipindahkan." : "The page you're looking for doesn't exist or may have been moved."}
      </p>
      <div className="mt-2 flex gap-3">
        <Link href={homeHref}>
          <Button>{homeLabel}</Button>
        </Link>
        <Link href={user ? (isAdmin ? "/admin/countries" : "/my-learning") : "/explore"}>
          <Button variant="outline">
            {user
              ? isAdmin
                ? isId
                  ? "Kelola negara"
                  : "Manage countries"
                : isId
                  ? "Perjalanan Saya"
                  : "My Learning"
              : isId
                ? "Jelajahi budaya"
                : "Explore cultures"}
          </Button>
        </Link>
      </div>
    </div>
  );
}
