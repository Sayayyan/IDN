import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { JourneyManager } from "@/features/admin/journey-manager";
import { JourneyTable } from "@/features/admin/journey-table";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminJourney, ApiResponse, Country } from "@/types";

export default async function AdminJourneysPage() {
  const locale = await getLocale();
  const isId = locale === "id";

  const [journeys, countries] = await Promise.all([
    serverFetch<ApiResponse<AdminJourney[]>>("/admin/journeys").catch(
      () => null
    ),
    serverFetch<ApiResponse<Country[]>>("/admin/countries").catch(() => null),
  ]);

  const rows = journeys?.data ?? [];
  const countryList = countries?.data ?? [];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Perjalanan" : "Journeys"}
        description={
          isId
            ? "Kelola perjalanan budaya yang dipublikasikan kepada pembelajar."
            : "Manage the cultural journeys published to learners."
        }
        actions={<JourneyManager countries={countryList} isId={isId} />}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada perjalanan" : "No journeys yet"}
          description={
            isId
              ? "Tambahkan perjalanan pertama untuk mulai menyusun pembelajaran."
              : "Add your first journey to start composing lessons."
          }
        />
      ) : (
        <JourneyTable rows={rows} countries={countryList} isId={isId} />
      )}
    </div>
  );
}
