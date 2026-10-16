import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CountryManager } from "@/features/admin/country-manager";
import { CountryTable } from "@/features/admin/country-table";
import { EmptyState } from "@/components/ui/empty-state";
import type { AdminCountry, ApiResponse } from "@/types";

export default async function AdminCountriesPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const countries = await serverFetch<ApiResponse<AdminCountry[]>>(
    "/admin/countries"
  ).catch(() => null);

  const rows = countries?.data ?? [];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Negara" : "Countries"}
        description={
          isId
            ? "Kelola budaya dan informasi negara yang ditampilkan kepada pembelajar."
            : "Manage the cultures and country information shown to learners."
        }
        actions={<CountryManager isId={isId} />}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada negara" : "No countries yet"}
          description={
            isId
              ? "Tambahkan negara pertama untuk mulai menyusun budaya."
              : "Add your first country to start composing cultures."
          }
        />
      ) : (
        <CountryTable rows={rows} isId={isId} />
      )}
    </div>
  );
}
