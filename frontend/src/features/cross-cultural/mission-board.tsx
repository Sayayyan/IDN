"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buttonLinkClasses } from "@/components/ui/button";
import { tx } from "@/lib/content-id";
import { cn } from "@/lib/utils";
import type { ChallengeCatalogueItem, MissionCategory, MissionDifficulty, PairCountry } from "./types";

const CATEGORIES: MissionCategory[] = ["technology", "language", "leadership"];
const DIFFICULTIES: MissionDifficulty[] = ["beginner", "intermediate", "advanced"];

export const categoryLabel = (category: MissionCategory, isId: boolean) =>
  ({
    technology: isId ? "Teknologi" : "Technology",
    language: isId ? "Bahasa" : "Language",
    leadership: isId ? "Kepemimpinan" : "Leadership",
  })[category];

export const difficultyLabel = (difficulty: MissionDifficulty, isId: boolean) =>
  ({
    beginner: isId ? "Pemula" : "Beginner",
    intermediate: isId ? "Menengah" : "Intermediate",
    advanced: isId ? "Lanjutan" : "Advanced",
  })[difficulty];

const categoryTone: Record<MissionCategory, string> = {
  technology: "border-sky/40 text-sky",
  language: "border-primary/40 text-primary",
  leadership: "border-secondary/40 text-secondary",
};

function Pair({ a, b, isId }: { a: PairCountry | null; b: PairCountry | null; isId: boolean }) {
  const locale = isId ? "id" : "en";
  return (
    <p className="min-w-0 break-words text-xs font-medium text-text-muted">
      {tx(a?.name, locale)} <span aria-hidden="true">×</span> {tx(b?.name, locale)}
    </p>
  );
}

function MissionCard({ item, isId }: { item: ChallengeCatalogueItem; isId: boolean }) {
  const status =
    item.status === "completed" ? (isId ? "Selesai" : "Completed") : item.status === "available" ? (isId ? "Tersedia" : "Available") : (isId ? "Terkunci" : "Locked");

  return (
    <article className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)] transition-shadow hover:shadow-[var(--shadow-md)] dark:bg-surface-elevated">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-sm border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em]", categoryTone[item.category])}>
          {categoryLabel(item.category, isId)}
        </span>
        <span className="rounded-sm border border-border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-text-muted">
          {difficultyLabel(item.difficulty, isId)}
        </span>
        <span
          className={cn(
            "ml-auto text-[0.65rem] font-semibold uppercase tracking-[0.12em]",
            item.status === "completed" ? "text-success" : item.status === "available" ? "text-fg" : "text-text-subtle"
          )}
        >
          {status}
        </span>
      </div>
      <h3 className="mt-3 break-words font-heading text-lg font-semibold text-fg">{item.title}</h3>
      <Pair a={item.countryA} b={item.countryB} isId={isId} />
      {item.description && <p className="mt-2 text-sm leading-relaxed text-text-muted">{item.description}</p>}
      <p className="mt-3 text-xs text-text-subtle">
        {isId ? `±${item.estimatedMinutes} menit` : `about ${item.estimatedMinutes} min`} · {item.situationCount} {isId ? "situasi" : "situations"} · +{item.xpReward} XP
      </p>
      <div className="mt-auto pt-4">
        {item.unlocked ? (
          <Link href={`/cross-cultural/${item.slug}`} className={cn(buttonLinkClasses.primary, "inline-flex min-h-11 px-5")}>
            {item.status === "completed" ? (isId ? "Tinjau Misi" : "Review Mission") : (isId ? "Mulai Misi" : "Start Mission")}
          </Link>
        ) : (
          <p className="text-xs leading-relaxed text-text-muted">
            {isId
              ? "Terbuka setelah Culture Path wajib kedua negara ini selesai."
              : "Opens once the required Culture Paths of both countries are completed."}
          </p>
        )}
      </div>
    </article>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active ? "border-fg bg-fg text-bg" : "border-border-strong bg-surface text-fg hover:border-fg"
      )}
    >
      {children}
    </button>
  );
}

/** Mission list with search, track, difficulty and status filters. */
export function MissionBoard({ missions, isId }: { missions: ChallengeCatalogueItem[]; isId: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<MissionCategory | "all">("all");
  const [difficulty, setDifficulty] = useState<MissionDifficulty | "all">("all");
  const [openOnly, setOpenOnly] = useState(false);

  const counts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c, missions.filter((m) => m.category === c).length])) as Record<MissionCategory, number>,
    [missions]
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return missions.filter((m) => {
      if (category !== "all" && m.category !== category) return false;
      if (difficulty !== "all" && m.difficulty !== difficulty) return false;
      if (openOnly && !m.unlocked) return false;
      if (!needle) return true;
      const haystack = [m.title, m.description, m.countryA?.name, m.countryB?.name, tx(m.countryA?.name, "id"), tx(m.countryB?.name, "id")]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [missions, query, category, difficulty, openOnly]);

  const reset = () => {
    setQuery("");
    setCategory("all");
    setDifficulty("all");
    setOpenOnly(false);
  };

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label={isId ? "Ringkasan kategori" : "Track summary"}>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(category === c ? "all" : c)}
            aria-pressed={category === c}
            className={cn(
              "rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              category === c ? "border-fg bg-surface-alt" : "border-border bg-surface hover:border-border-strong"
            )}
          >
            <span className={cn("text-[0.65rem] font-semibold uppercase tracking-[0.14em]", categoryTone[c].split(" ")[1])}>{categoryLabel(c, isId)}</span>
            <span className="mt-1 block font-heading text-2xl font-semibold text-fg">{counts[c]}</span>
            <span className="text-xs text-text-muted">{isId ? "misi" : "missions"}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:p-5">
        <label htmlFor="mission-search" className="sr-only">
          {isId ? "Cari misi" : "Search missions"}
        </label>
        <input
          id="mission-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isId ? "Cari misi, negara, atau topik..." : "Search missions, countries, or topics..."}
          className="h-11 w-full rounded-md border border-border-strong bg-input px-3.5 text-sm text-fg placeholder:text-text-subtle focus-visible:border-primary focus-visible:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={isId ? "Kategori" : "Track"}>
          <FilterChip active={category === "all"} onClick={() => setCategory("all")}>{isId ? "Semua kategori" : "All tracks"}</FilterChip>
          {CATEGORIES.map((c) => (
            <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>{categoryLabel(c, isId)}</FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={isId ? "Tingkat kesulitan" : "Difficulty"}>
          <FilterChip active={difficulty === "all"} onClick={() => setDifficulty("all")}>{isId ? "Semua tingkat" : "All levels"}</FilterChip>
          {DIFFICULTIES.map((d) => (
            <FilterChip key={d} active={difficulty === d} onClick={() => setDifficulty(d)}>{difficultyLabel(d, isId)}</FilterChip>
          ))}
          <label className="ml-auto inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs font-medium text-fg">
            <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
            {isId ? "Hanya yang terbuka" : "Open only"}
          </label>
        </div>
      </div>

      <p className="mt-5 text-sm text-text-muted" aria-live="polite">
        {isId ? `${visible.length} dari ${missions.length} misi` : `${visible.length} of ${missions.length} missions`}
      </p>

      {visible.length === 0 ? (
        <div className="mt-3 rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-sm text-text-muted">{isId ? "Tidak ada misi yang cocok dengan filter." : "No missions match these filters."}</p>
          <button type="button" onClick={reset} className="mt-3 text-sm font-semibold text-primary underline underline-offset-2">
            {isId ? "Atur ulang filter" : "Reset filters"}
          </button>
        </div>
      ) : (
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => (
            <MissionCard key={item.id} item={item} isId={isId} />
          ))}
        </div>
      )}
    </div>
  );
}
