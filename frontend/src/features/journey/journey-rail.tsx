import Link from "next/link";
import type { ReactNode } from "react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";
import type { JourneyMaterialsIndex, JourneyMaterialsProgress } from "@/types";

interface JourneyRailProps {
  journeySlug: string;
  locale: Locale;
  progress: JourneyMaterialsProgress;
  materials?: JourneyMaterialsIndex["materials"];
  /** Material currently open, highlighted in the list. */
  activeSlug?: string | null;
  activeId?: number | null;
  /** The index page already shows the bar in its header. */
  showProgress?: boolean;
  /** Journey identity card, used where the page header does not repeat it. */
  journey?: {
    title: string;
    country: { name: string; flagEmoji: string | null } | null;
  } | null;
}

/**
 * Context rail for the Bahan Belajar pages: the learner's own progress, the
 * journey's material list and the practice gate. Every number comes from the
 * backend payload; nothing here is decorative filler.
 *
 * Rendered as a sibling of the reading column, so it only becomes a side rail
 * at xl where there is room; below that it follows the content as a set of
 * cards.
 */
export function JourneyRail({
  journeySlug,
  locale,
  progress,
  materials = [],
  activeSlug,
  activeId,
  showProgress = true,
  journey = null,
}: JourneyRailProps) {
  const isId = locale === "id";
  const requiredTotal = Math.max(1, progress.requiredMaterialsTotal);

  return (
    <aside
      aria-label={isId ? "Bahan belajar dalam perjalanan ini" : "Materials in this journey"}
      className="flex w-full flex-col gap-4 xl:sticky xl:top-16"
    >
      {journey && (
        <RailCard title={isId ? "Perjalanan" : "Journey"}>
          <p className="text-sm leading-relaxed text-text-muted">
            {journey.country ? (
              <>
                <span aria-hidden="true">{journey.country.flagEmoji} </span>
                {tx(journey.country.name, locale)} ·{" "}
              </>
            ) : null}
            <span className="text-fg">{tx(journey.title, locale)}</span>
          </p>
          <Link
            href={`/journeys/${journeySlug}`}
            className="mt-2 inline-flex text-sm font-medium text-primary transition-colors hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            {isId ? "Lihat alur belajar" : "View the learning path"}
          </Link>
        </RailCard>
      )}

      {showProgress && (
        <RailCard title={isId ? "Kemajuan materi" : "Material progress"}>
          <Progress
            value={progress.requiredMaterialsCompleted}
            max={requiredTotal}
            label={
              isId
                ? `${progress.requiredMaterialsCompleted} dari ${progress.requiredMaterialsTotal} materi wajib`
                : `${progress.requiredMaterialsCompleted} of ${progress.requiredMaterialsTotal} required materials`
            }
          />
          <p className="mt-3 text-xs leading-relaxed text-text-subtle">
            {progress.allRequiredMaterialsCompleted
              ? isId
                ? "Semua materi wajib sudah selesai."
                : "All required materials are complete."
              : isId
                ? `${progress.materialsRemaining} materi lagi sebelum latihan terbuka.`
                : `${progress.materialsRemaining} more to unlock practice.`}
          </p>
        </RailCard>
      )}

      {materials.length > 0 && (
        <RailCard title={isId ? "Daftar materi" : "Materials"}>
          <ol className="flex flex-col gap-0.5">
            {materials.map((material, index) => {
              const active =
                (activeSlug != null && material.slug === activeSlug) ||
                (activeId != null && material.id === activeId);

              return (
                <li key={material.id}>
                  <Link
                    href={`/journeys/${journeySlug}/materials/${material.slug ?? material.id}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-start gap-2.5 rounded-md px-2 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      active
                        ? "bg-primary/10 text-fg"
                        : "text-text-muted hover:bg-surface-muted hover:text-fg"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium",
                        material.status === "completed"
                          ? "border-success bg-success/10 text-success"
                          : active
                            ? "border-primary bg-primary text-white"
                            : "border-border text-text-subtle"
                      )}
                    >
                      {material.status === "completed" ? "✓" : String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-snug">
                        {tx(material.title, locale)}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-subtle">
                        {material.estimatedMinutes} {isId ? "menit" : "min"}
                        {material.status === "completed" && (isId ? " · selesai" : " · done")}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </RailCard>
      )}

      <RailCard title={isId ? "Latihan" : "Practice"}>
        {progress.allRequiredMaterialsCompleted ? (
          <>
            <p className="text-sm leading-relaxed text-text-muted">
              {isId
                ? "Latihan sudah terbuka. Latih ungkapan dari materi ini dengan umpan balik langsung."
                : "Practice is unlocked. Drill the expressions from these materials with instant feedback."}
            </p>
            <Link
              href={`/journeys/${journeySlug}/practice`}
              className="mt-3 inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {isId ? "Mulai latihan" : "Start practice"}
            </Link>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-text-muted">
            {isId
              ? `Selesaikan seluruh ${progress.requiredMaterialsTotal} materi wajib untuk membuka latihan.`
              : `Finish all ${progress.requiredMaterialsTotal} required materials to unlock practice.`}
          </p>
        )}
      </RailCard>
    </aside>
  );
}

function RailCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <h2 className="mb-3 font-heading text-sm font-semibold text-fg">{title}</h2>
      {children}
    </div>
  );
}
