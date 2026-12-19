import Link from "next/link";
import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ExpressionManager } from "@/features/admin/expression-manager";
import { InsightManager } from "@/features/admin/insight-manager";
import { PracticeManager } from "@/features/admin/practice-manager";
import { SectionBuilder } from "@/features/admin/section-builder";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminLesson, ApiResponse } from "@/types";

export default async function AdminLessonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();
  const isId = locale === "id";

  const lesson = await serverFetch<ApiResponse<AdminLesson>>(
    `/admin/lessons/${id}`
  ).catch(() => null);

  if (!lesson?.data) {
    return (
      <div className="flex w-full flex-col">
        <EmptyState
          title={isId ? "Pelajaran tidak ditemukan" : "Lesson not found"}
          description={
            isId
              ? "Pelajaran ini mungkin telah dihapus."
              : "This lesson may have been deleted."
          }
          action={
            <Link
              href="/admin/lessons"
              className="text-sm font-medium text-primary hover:underline"
            >
              {isId ? "Kembali ke pelajaran" : "Back to lessons"}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        title={lesson.data.title}
        description={
          isId
            ? "Kelola ekspresi dan wawasan budaya untuk pelajaran ini."
            : "Manage expressions and culture insights for this lesson."
        }
        actions={
          <Link
            href="/admin/lessons"
            className="text-sm font-medium text-text-muted hover:text-fg"
          >
            {isId ? "Kembali" : "Back"}
          </Link>
        }
      />

      <section className="mb-10">
        <SectionBuilder lesson={lesson.data} isId={isId} />
      </section>

      <section className="mb-10">
        <ExpressionManager lesson={lesson.data} isId={isId} />
      </section>

      <section className="mb-10">
        <PracticeManager lesson={lesson.data} isId={isId} />
      </section>

      <section>
        <InsightManager lesson={lesson.data} isId={isId} />
      </section>
    </div>
  );
}
