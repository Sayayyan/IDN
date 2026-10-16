import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { QuizManager } from "@/features/admin/quiz-manager";
import { QuizTable } from "@/features/admin/quiz-table";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminJourney, AdminQuiz, ApiResponse } from "@/types";

export default async function AdminQuizzesPage() {
  const locale = await getLocale();
  const isId = locale === "id";

  const [quizzes, journeys] = await Promise.all([
    serverFetch<ApiResponse<AdminQuiz[]>>("/admin/quizzes").catch(() => null),
    serverFetch<ApiResponse<AdminJourney[]>>("/admin/journeys").catch(() => null),
  ]);

  const rows = quizzes?.data ?? [];
  const journeyRows = journeys?.data ?? [];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Kuis" : "Quizzes"}
        description={
          isId
            ? "Kelola kuis, pertanyaan, dan pilihan jawaban untuk setiap perjalanan."
            : "Manage quizzes, questions, and answer options for each journey."
        }
        actions={<QuizManager journeys={journeyRows} isId={isId} />}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada kuis" : "No quizzes yet"}
          description={
            isId
              ? "Tambahkan kuis pertama untuk menguji pemahaman pembelajar."
              : "Add your first quiz to start testing learner comprehension."
          }
        />
      ) : (
        <QuizTable rows={rows} journeys={journeyRows} isId={isId} />
      )}
    </div>
  );
}
