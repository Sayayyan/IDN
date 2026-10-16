import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type {
  AdminAchievementWithUnlocks,
  ApiResponse,
} from "@/types";

export default async function AdminAchievementsPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const achievements = await serverFetch<
    ApiResponse<AdminAchievementWithUnlocks[]>
  >("/admin/achievements").catch(() => null);
  const rows = achievements?.data ?? [];

  const requirementLabel = (type: string): string => {
    const map: Record<string, [string, string]> = {
      lessons_completed: ["Pelajaran selesai", "Lessons completed"],
      journeys_completed: ["Perjalanan selesai", "Journeys completed"],
      scenarios_completed: ["Skenario selesai", "Scenarios completed"],
      xp_total: ["Total XP", "Total XP"],
      level_reached: ["Level tercapai", "Level reached"],
      quizzes_passed: ["Kuis lulus", "Quizzes passed"],
    };
    return (map[type] ?? [type, type])[isId ? 0 : 1];
  };

  const columns: AdminTableColumn<AdminAchievementWithUnlocks>[] = [
    {
      header: isId ? "Pencapaian" : "Achievement",
      cell: (a) => (
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="text-xl">{a.icon}</span>
          <div className="flex flex-col">
            <span className="font-medium text-fg">{a.name}</span>
            <span className="text-xs text-text-muted">{a.slug}</span>
          </div>
        </div>
      ),
    },
    {
      header: isId ? "Deskripsi" : "Description",
      hideOnMobile: true,
      cell: (a) => (
        <span className="text-text-muted line-clamp-2 max-w-md">{a.description}</span>
      ),
    },
    {
      header: isId ? "Syarat" : "Requirement",
      hideOnMobile: true,
      cell: (a) => (
        <span className="text-text-muted">
          {requirementLabel(a.requirementType)} ≥ {a.requirementValue}
        </span>
      ),
    },
    {
      header: "XP",
      hideOnMobile: true,
      cell: (a) => <span className="text-text-muted">{a.xpReward}</span>,
    },
    {
      header: isId ? "Terbuka" : "Unlocked",
      cell: (a) => (
        <Badge variant={a.unlockCount > 0 ? "success" : "default"}>
          {a.unlockCount}{" "}
          {isId ? "pengguna" : "users"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Pencapaian" : "Achievements"}
        description={
          isId
            ? "Pencapaian dievaluasi dari aktivitas nyata dan tidak dapat diklaim manual. Lihat jumlah pengguna yang telah membukanya."
            : "Achievements are evaluated from real activity and cannot be claimed manually. See how many users have unlocked each."
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada pencapaian" : "No achievements yet"}
          description={
            isId
              ? "Jalankan AchievementSeeder untuk membuatnya."
              : "Run the AchievementSeeder to create them."
          }
        />
      ) : (
        <AdminTable columns={columns} rows={rows} rowKey={(a) => a.id} />
      )}
    </div>
  );
}
