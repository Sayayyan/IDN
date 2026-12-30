"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export interface TeamRow {
  id: number;
  rank: number;
  name: string;
  slug: string;
  school: string | null;
  description: string | null;
  memberCount: number;
  schoolCount: number;
  points: number;
  isMine: boolean;
  isFull: boolean;
  members: Array<{ name: string; xp: number; school: string | null }>;
}

export interface TeamBoardData {
  teams: TeamRow[];
  myTeamId: number | null;
  maxMembers: number;
}

async function send(path: string, method: "POST" | "DELETE", body?: unknown): Promise<TeamBoardData> {
  const res = await fetch(`/api/progress/${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fieldError = json.errors ? (Object.values(json.errors)[0] as string[] | undefined)?.[0] : undefined;
    throw new Error(json.code ?? fieldError ?? json.message ?? "REQUEST_FAILED");
  }
  return json.data as TeamBoardData;
}

function Medal({ rank }: { rank: number }) {
  const tone = rank === 1 ? "bg-accent text-white" : rank === 2 ? "bg-text-subtle text-white" : rank === 3 ? "bg-coral text-white" : "bg-surface-alt text-fg";
  return (
    <span className={cn("num flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold", tone)} aria-label={`#${rank}`}>
      {rank}
    </span>
  );
}

export function TeamBoard({ initial, isId }: { initial: TeamBoardData; isId: boolean }) {
  const router = useRouter();
  const [board, setBoard] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [description, setDescription] = useState("");
  const [expanded, setExpanded] = useState<number | null>(initial.myTeamId);

  const myTeam = board.teams.find((t) => t.isMine) ?? null;
  const maxPoints = Math.max(1, ...board.teams.map((t) => t.points));

  const explain = (code: string) =>
    ({
      ALREADY_IN_TEAM: isId ? "Keluar dari timmu sekarang sebelum bergabung ke tim lain." : "Leave your current team before joining another.",
      TEAM_FULL: isId ? "Tim ini sudah penuh." : "This team is already full.",
      REQUEST_FAILED: isId ? "Permintaan gagal. Coba lagi." : "Request failed. Please try again.",
    })[code] ?? code;

  async function run(key: string, action: () => Promise<TeamBoardData>) {
    setBusy(key);
    setError("");
    try {
      const next = await action();
      setBoard(next);
      setExpanded(next.myTeamId);
      router.refresh();
    } catch (e) {
      setError(explain(e instanceof Error ? e.message : "REQUEST_FAILED"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-labelledby="leaderboard-title" className="min-w-0">
        <h2 id="leaderboard-title" className="mb-3 font-heading text-xl font-semibold text-fg">
          {isId ? "Peringkat tim" : "Team ranking"}
        </h2>
        {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
        {board.teams.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-6 text-sm text-text-muted">
            {isId ? "Belum ada tim. Jadilah yang pertama membuat tim." : "No teams yet. Be the first to create one."}
          </p>
        ) : (
          <ol className="space-y-3">
            {board.teams.map((team) => (
              <li
                key={team.id}
                className={cn(
                  "rounded-lg border bg-surface p-4 transition-shadow dark:bg-surface-elevated sm:p-5",
                  team.isMine ? "border-primary shadow-[var(--shadow-md)]" : "border-border"
                )}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <Medal rank={team.rank} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <h3 className="break-words font-heading text-lg font-semibold text-fg">{team.name}</h3>
                      {team.isMine && (
                        <span className="rounded-sm bg-primary px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-primary-ink">
                          {isId ? "Timmu" : "Your team"}
                        </span>
                      )}
                    </div>
                    {team.description && <p className="mt-1 text-sm leading-relaxed text-text-muted">{team.description}</p>}
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-alt" aria-hidden="true">
                      <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(team.points / maxPoints) * 100}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-text-muted">
                      <span className="num font-semibold text-fg">{team.points.toLocaleString(isId ? "id-ID" : "en-US")} {isId ? "poin" : "points"}</span>
                      {" · "}
                      {team.memberCount}/{board.maxMembers} {isId ? "anggota" : "members"}
                      {team.schoolCount > 0 && ` · ${team.schoolCount} ${isId ? "sekolah" : team.schoolCount === 1 ? "school" : "schools"}`}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 pl-12 sm:pl-[3.25rem]">
                  {team.memberCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === team.id ? null : team.id)}
                      aria-expanded={expanded === team.id}
                      className="min-h-9 rounded-md px-2 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {expanded === team.id ? (isId ? "Sembunyikan anggota" : "Hide members") : (isId ? "Lihat anggota" : "View members")}
                    </button>
                  )}
                  {team.isMine ? (
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={busy === `leave`}
                      onClick={() => run("leave", () => send("teams/membership", "DELETE"))}
                    >
                      {isId ? "Keluar dari tim" : "Leave team"}
                    </Button>
                  ) : (
                    !myTeam && (
                      <Button
                        size="sm"
                        disabled={team.isFull}
                        isLoading={busy === `join-${team.id}`}
                        onClick={() => run(`join-${team.id}`, () => send(`teams/${team.id}/join`, "POST", { school: school || undefined }))}
                      >
                        {team.isFull ? (isId ? "Penuh" : "Full") : (isId ? "Gabung" : "Join")}
                      </Button>
                    )
                  )}
                </div>

                {expanded === team.id && team.members.length > 0 && (
                  <ul className="mt-3 divide-y divide-border rounded-md border border-border sm:ml-[3.25rem]">
                    {team.members.map((member, i) => (
                      <li key={`${member.name}-${i}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <span className="min-w-0 truncate text-fg">
                          {member.name}
                          {member.school && <span className="text-text-muted"> · {member.school}</span>}
                        </span>
                        <span className="num shrink-0 text-xs text-text-muted">{member.xp} XP</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <section className="rounded-lg border border-border bg-surface p-5 dark:bg-surface-elevated">
          <h2 className="font-heading text-lg font-semibold text-fg">{isId ? "Cara poin tim dihitung" : "How team points work"}</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            {isId
              ? "Poin tim adalah jumlah XP semua anggota. XP didapat dari materi, latihan, simulasi, kuis, dan misi yang benar-benar diselesaikan."
              : "Team points are the sum of every member's XP. XP comes from materials, practice, simulations, quizzes, and missions actually completed."}
          </p>
          <p className="mt-2 text-xs text-text-subtle">
            {isId ? `Satu pelajar hanya boleh di satu tim. Maksimal ${board.maxMembers} anggota per tim.` : `One team per learner. Up to ${board.maxMembers} members per team.`}
          </p>
        </section>

        {!myTeam && (
          <section className="rounded-lg border border-border bg-surface p-5 dark:bg-surface-elevated">
            <h2 className="font-heading text-lg font-semibold text-fg">{isId ? "Buat tim baru" : "Create a team"}</h2>
            <form
              className="mt-3 flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                run("create", () => send("teams", "POST", { name, school: school || undefined, description: description || undefined }));
              }}
            >
              <Input label={isId ? "Nama tim" : "Team name"} name="team-name" required minLength={3} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
              <Input
                label={isId ? "Asal sekolahmu (opsional)" : "Your school (optional)"}
                name="team-school"
                maxLength={120}
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                hint={isId ? "Dipakai juga saat bergabung ke tim lain." : "Also used when you join another team."}
              />
              <Input label={isId ? "Deskripsi singkat (opsional)" : "Short description (optional)"} name="team-description" maxLength={280} value={description} onChange={(e) => setDescription(e.target.value)} />
              <Button type="submit" isLoading={busy === "create"} disabled={name.trim().length < 3}>
                {isId ? "Buat dan gabung" : "Create and join"}
              </Button>
            </form>
          </section>
        )}
      </aside>
    </div>
  );
}
