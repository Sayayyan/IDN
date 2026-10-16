import Link from "next/link";
import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { QuestionManager } from "@/features/admin/question-manager";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminQuiz, ApiResponse } from "@/types";

export default async function AdminQuizDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();
  const isId = locale === "id";

  const quiz = await serverFetch<ApiResponse<AdminQuiz>>(
    `/admin/quizzes/${id}`
  ).catch(() => null);

  if (!quiz?.data) {
    return (
      <div className="flex w-full flex-col">
        <EmptyState
          title={isId ? "Kuis tidak ditemukan" : "Quiz not found"}
          description={
            isId
              ? "Kuis ini mungkin telah dihapus."
              : "This quiz may have been deleted."
          }
          action={
            <Link
              href="/admin/quizzes"
              className="text-sm font-medium text-primary hover:underline"
            >
              {isId ? "← Kembali ke kuis" : "← Back to quizzes"}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={quiz.data.title}
        description={
          isId
            ? "Kelola pertanyaan dan pilihan jawaban untuk kuis ini."
            : "Manage questions and answer options for this quiz."
        }
        actions={
          <Link
            href="/admin/quizzes"
            className="text-sm font-medium text-text-muted hover:text-fg"
          >
            {isId ? "← Kembali" : "← Back"}
          </Link>
        }
      />

      <section>
        <QuestionManager quiz={quiz.data} isId={isId} />
      </section>
    </div>
  );
}
