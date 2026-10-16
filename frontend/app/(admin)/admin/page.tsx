import { getLocale } from "@/services/locale";
import Link from "next/link";
import { contentApi } from "@/services/content";

const adminAreas = [
  { href: "/admin/countries", label: ["Negara", "Countries"], description: ["Kelola budaya dan informasi negara.", "Manage cultures and country information."] },
  { href: "/admin/journeys", label: ["Perjalanan", "Journeys"], description: ["Susun alur pembelajaran lintas budaya.", "Organize cross-cultural learning paths."] },
  { href: "/admin/lessons", label: ["Pelajaran", "Lessons"], description: ["Kelola materi, ekspresi, dan wawasan.", "Manage lessons, expressions, and insights."] },
  { href: "/admin/scenarios", label: ["Skenario", "Scenarios"], description: ["Bangun percakapan dan pilihan bercabang.", "Build conversations and branching choices."] },
  { href: "/admin/users", label: ["Pengguna", "Users"], description: ["Tinjau pengguna dan peran akses.", "Review learners and access roles."] },
  { href: "/admin/analytics", label: ["Analitik", "Analytics"], description: ["Pantau penggunaan dan hasil pembelajaran.", "Monitor usage and learning outcomes."] },
] as const;

export default async function AdminPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const [countries, journeys] = await Promise.all([
    contentApi.countries().catch(() => []),
    contentApi.journeys().catch(() => []),
  ]);
  const lessonCount = journeys.reduce((total, journey) => total + (journey.lessonCount ?? 0), 0);
  const summary = [
    [isId ? "Budaya" : "Cultures", String(countries.length)],
    [isId ? "Perjalanan" : "Journeys", String(journeys.length)],
    [isId ? "Pelajaran" : "Lessons", String(lessonCount)],
    [isId ? "Status konten" : "Content status", isId ? "Aktif" : "Active"],
  ];

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">CultureBridge CMS</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-fg">{isId ? "Ringkasan Admin" : "Admin Overview"}</h1>
        <p className="mt-2 max-w-2xl text-text-muted">{isId ? "Kelola konten, pengalaman belajar, pengguna, dan performa platform dari satu ruang kerja." : "Manage content, learning experiences, users, and platform performance from one workspace."}</p>
      </header>

      <section aria-label={isId ? "Ringkasan platform" : "Platform summary"} className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map(([label, value]) => (
          <div key={label} className="rounded-md border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">{label}</p>
            <p className="mt-2 font-heading text-3xl font-semibold text-fg">{value}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="admin-areas-title" className="flex flex-1 flex-col">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="admin-areas-title" className="font-heading text-xl font-semibold text-fg">{isId ? "Ruang pengelolaan" : "Management areas"}</h2>
            <p className="mt-1 text-sm text-text-muted">{isId ? "Pilih bagian yang ingin Anda kelola." : "Choose the area you want to manage."}</p>
          </div>
          <span className="text-xs text-text-subtle">{isId ? "Fase admin berikutnya" : "Next admin phase"}</span>
        </div>
        <div className="grid flex-1 auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
          {adminAreas.map((area, index) => (
            <Link
              key={area.href}
              href={area.href}
              className="group flex min-h-40 flex-col justify-between rounded-md border border-border bg-surface p-6 transition-colors hover:border-primary/40 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="text-xs font-semibold text-primary">0{index + 1}</span>
              <div className="mt-8">
                <h3 className="font-heading text-lg font-semibold text-fg">{area.label[isId ? 0 : 1]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">{area.description[isId ? 0 : 1]}</p>
              </div>
              <span className="mt-5 text-sm font-medium text-primary transition-transform group-hover:translate-x-1">{isId ? "Buka bagian" : "Open section"} →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
