import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { TeamBoard, type TeamBoardData } from "@/features/teams/team-board";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Papan Tim" : "Team Board" };
}

export default async function TeamsPage() {
  if ((await getAuthToken()) === null) redirect("/login?redirect=/teams");
  const isId = (await getLocale()) === "id";
  const response = await serverFetch<{ data: TeamBoardData }>("/teams").catch(() => null);
  if (!response) redirect("/login?redirect=/teams");

  return (
    <div className="mx-auto w-full max-w-6xl pb-10">
      <DashboardHeader
        kicker={isId ? "Belajar bersama lintas sekolah" : "Learn together across schools"}
        title={isId ? "Papan Tim" : "Team Board"}
        subtitle={
          isId
            ? "Bergabunglah dengan tim lintas sekolah, kumpulkan XP bersama, dan lihat peringkat tim berdasarkan poin."
            : "Join a cross-school team, earn XP together, and see how teams rank by points."
        }
      />
      <TeamBoard initial={response.data} isId={isId} />
    </div>
  );
}
