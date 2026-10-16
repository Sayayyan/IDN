import { getLocale } from "@/services/locale";

export default async function AdminPage() {
  const locale = await getLocale();
  const isId = locale === "id";

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-3xl font-semibold text-fg">{isId ? "Ringkasan Admin" : "Admin Overview"}</h1>
      <p className="mt-2 text-text-muted">{isId ? "Kelola konten dan pengguna CultureBridge." : "Manage CultureBridge content and users."}</p>
      <p className="mt-8 text-sm text-text-subtle">{isId ? "Dashboard admin akan hadir pada Fase 5." : "Admin dashboard coming in Phase 5."}</p>
    </div>
  );
}
