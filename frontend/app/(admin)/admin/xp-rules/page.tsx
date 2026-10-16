import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminXpRules, ApiResponse } from "@/types";

export default async function AdminXpRulesPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const rules = await serverFetch<ApiResponse<AdminXpRules>>(
    "/admin/xp-rules"
  ).catch(() => null);

  if (!rules) {
    return (
      <div className="flex w-full flex-col">
        <AdminPageHeader
          eyebrow="CultureBridge CMS"
          title={isId ? "Aturan XP" : "XP Rules"}
        />
        <EmptyState
          title={isId ? "Aturan XP tidak tersedia" : "XP rules unavailable"}
          description={
            isId
              ? "Pastikan backend berjalan, lalu coba lagi."
              : "Make sure the backend is running, then try again."
          }
        />
      </div>
    );
  }

  const r = rules.data;

  const sourceColumns: AdminTableColumn<(typeof r.sources)[number]>[] = [
    {
      header: isId ? "Sumber" : "Source",
      cell: (s) => <span className="font-medium text-fg">{s.label}</span>,
    },
    {
      header: "XP",
      cell: (s) => <span className="text-text-muted">{String(s.value)}</span>,
    },
    {
      header: isId ? "Dapat dikonfigurasi" : "Configurable",
      hideOnMobile: true,
      cell: (s) => (
        <Badge variant={s.configurable ? "success" : "default"}>
          {s.configurable
            ? isId
              ? "Ya"
              : "Yes"
            : isId
              ? "Tetap"
              : "Fixed"}
        </Badge>
      ),
    },
  ];

  const levelColumns: AdminTableColumn<{ level: number; cumulativeXp: number }>[] = [
    {
      header: "Level",
      cell: (l) => <span className="font-medium text-fg">L{l.level}</span>,
    },
    {
      header: isId ? "XP kumulatif" : "Cumulative XP",
      cell: (l) => <span className="text-text-muted">{l.cumulativeXp}</span>,
    },
  ];

  const highlightCards: Array<{ label: string; value: string | number }> = [
    { label: isId ? "XP per pelajaran" : "XP per lesson", value: r.lessonXp },
    { label: isId ? "XP per skenario" : "XP per scenario", value: r.scenarioXp },
    { label: isId ? "Batas harian" : "Daily cap", value: r.dailyCap },
  ];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Aturan XP" : "XP Rules"}
        description={
          isId
            ? "Nilai XP dan kurva level yang mengatur gamifikasi. Buku besar XP tetap menjadi sumber kebenaran."
            : "The XP values and level curve governing gamification. The XP ledger remains the single source of truth."
        }
      />

      <section
        aria-label={isId ? "Nilai utama" : "Key values"}
        className="mb-8 grid gap-4 sm:grid-cols-3"
      >
        {highlightCards.map((c) => (
          <div key={c.label} className="rounded-md border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
              {c.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-semibold text-fg">
              {c.value}
            </p>
          </div>
        ))}
      </section>

      <section
        aria-labelledby="xp-sources-title"
        className="mb-8"
      >
        <h2
          id="xp-sources-title"
          className="mb-3 font-heading text-lg font-semibold text-fg"
        >
          {isId ? "Sumber XP" : "XP sources"}
        </h2>
        <AdminTable
          columns={sourceColumns}
          rows={r.sources}
          rowKey={(s) => s.key}
        />
      </section>

      <section
        aria-labelledby="level-curve-title"
        className="mb-8"
      >
        <h2
          id="level-curve-title"
          className="mb-1 font-heading text-lg font-semibold text-fg"
        >
          {isId ? "Kurva level" : "Level curve"}
        </h2>
        <p className="mb-3 text-sm text-text-muted">
          {isId
            ? `Rumus: ${r.levelCurveFormula} (XP kumulatif untuk level L)`
            : `Formula: ${r.levelCurveFormula} (cumulative XP for level L)`}
        </p>
        <AdminTable
          columns={levelColumns}
          rows={r.levels}
          rowKey={(l) => l.level}
        />
      </section>
    </div>
  );
}
