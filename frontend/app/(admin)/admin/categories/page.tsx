import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryManager } from "@/features/admin/category-manager";
import { CategoryTable } from "@/features/admin/category-table";
import { EmptyState } from "@/components/ui/empty-state";
import type { ApiResponse, Category } from "@/types";

export default async function AdminCategoriesPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const categories = await serverFetch<ApiResponse<Category[]>>(
    "/admin/categories"
  ).catch(() => null);

  const rows = categories?.data ?? [];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Kategori" : "Categories"}
        description={
          isId
            ? "Kelola kategori konten yang digunakan untuk mengelompokkan perjalanan budaya."
            : "Manage the content categories used to group cultural journeys."
        }
        actions={<CategoryManager isId={isId} />}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada kategori" : "No categories yet"}
          description={
            isId
              ? "Tambahkan kategori pertama untuk mengelompokkan perjalanan."
              : "Add your first category to start grouping journeys."
          }
        />
      ) : (
        <CategoryTable rows={rows} isId={isId} />
      )}
    </div>
  );
}
