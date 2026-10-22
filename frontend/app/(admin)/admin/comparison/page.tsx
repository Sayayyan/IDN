import { getLocale } from "@/services/locale";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ComparisonManager } from "@/features/admin/comparison-manager";

export default async function AdminComparisonPage() {
  const isId = (await getLocale()) === "id";

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        title={isId ? "Perbandingan budaya" : "Culture comparison"}
        description={isId
          ? "Kelola topik dan konteks per negara. Hindari generalisasi; cantumkan konteks dan sumber."
          : "Curate topics and country-specific context. Avoid generalizations; include context and sources."}
      />
      <ComparisonManager isId={isId} />
    </div>
  );
}
