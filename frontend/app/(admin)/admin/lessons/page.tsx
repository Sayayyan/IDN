import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LessonManager } from "@/features/admin/lesson-manager";
import { LessonTable } from "@/features/admin/lesson-table";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminJourney, AdminLesson, ApiResponse } from "@/types";

export default async function AdminLessonsPage() {
  const locale = await getLocale();
  const isId = locale === "id";

  const [lessons, journeys] = await Promise.all([
    serverFetch<ApiResponse<AdminLesson[]>>("/admin/lessons").catch(
      () => null
    ),
    serverFetch<ApiResponse<AdminJourney[]>>("/admin/journeys").catch(
      () => null
    ),
  ]);

  const rows = lessons?.data ?? [];
  const journeyRows = journeys?.data ?? [];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Pelajaran" : "Lessons"}
        description={
          isId
            ? "Kelola pelajaran, ekspresi, dan wawasan budaya untuk setiap perjalanan."
            : "Manage lessons, expressions, and culture insights for each journey."
        }
        actions={<LessonManager journeys={journeyRows} isId={isId} />}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada pelajaran" : "No lessons yet"}
          description={
            isId
              ? "Tambahkan pelajaran pertama untuk mulai menyusun ekspresi dan wawasan."
              : "Add your first lesson to start composing expressions and insights."
          }
        />
      ) : (
        <LessonTable rows={rows} journeys={journeyRows} isId={isId} />
      )}
    </div>
  );
}
