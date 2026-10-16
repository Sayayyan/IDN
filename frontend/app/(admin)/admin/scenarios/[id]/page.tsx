import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SituationManager } from "@/features/admin/situation-manager";
import { Button } from "@/components/ui/button";
import type { AdminScenario, ApiResponse } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminScenarioDetailPage({ params }: PageProps) {
  const { id } = await params;
  const scenarioId = Number(id);
  if (!Number.isFinite(scenarioId) || scenarioId <= 0) {
    notFound();
  }

  const locale = await getLocale();
  const isId = locale === "id";

  const scenario = await serverFetch<ApiResponse<AdminScenario>>(
    `/admin/scenarios/${scenarioId}`
  ).catch(() => null);

  if (!scenario?.data) {
    notFound();
  }

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={scenario.data.title}
        description={
          isId
            ? "Kelola situasi dan pilihan bercabang dalam skenario ini."
            : "Manage the situations and branching choices in this scenario."
        }
        actions={
          <Link href="/admin/scenarios">
            <Button size="sm" variant="outline">
              {isId ? "← Kembali ke skenario" : "← Back to scenarios"}
            </Button>
          </Link>
        }
      />
      <SituationManager scenario={scenario.data} isId={isId} />
    </div>
  );
}
