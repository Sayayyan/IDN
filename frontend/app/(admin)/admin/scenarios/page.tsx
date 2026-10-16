import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ScenarioManager } from "@/features/admin/scenario-manager";
import { ScenarioTable } from "@/features/admin/scenario-table";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminJourney, AdminScenario, ApiResponse } from "@/types";

export default async function AdminScenariosPage() {
  const locale = await getLocale();
  const isId = locale === "id";

  const [scenarios, journeys] = await Promise.all([
    serverFetch<ApiResponse<AdminScenario[]>>("/admin/scenarios").catch(
      () => null
    ),
    serverFetch<ApiResponse<AdminJourney[]>>("/admin/journeys").catch(
      () => null
    ),
  ]);

  const rows = scenarios?.data ?? [];
  const journeyList = journeys?.data ?? [];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Skenario" : "Scenarios"}
        description={
          isId
            ? "Bangun percakapan dan pilihan bercabang untuk pembelajar."
            : "Build conversations and branching choices for learners."
        }
        actions={<ScenarioManager journeys={journeyList} isId={isId} />}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada skenario" : "No scenarios yet"}
          description={
            isId
              ? "Tambahkan skenario pertama untuk mulai menyusun percakapan."
              : "Add your first scenario to start composing conversations."
          }
        />
      ) : (
        <ScenarioTable rows={rows} journeys={journeyList} isId={isId} />
      )}
    </div>
  );
}
