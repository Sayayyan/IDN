import Image from "next/image";
import { cn } from "@/lib/utils";

interface AuthShowcaseProps {
  isId: boolean;
  className?: string;
}

const CULTURES = [
  { code: "ID", id: "Indonesia", en: "Indonesia" },
  { code: "JP", id: "Jepang", en: "Japan" },
  { code: "KR", id: "Korea Selatan", en: "South Korea" },
  { code: "GB", id: "Britania Raya", en: "United Kingdom" },
];

const STAGES = [
  { id: "Bahan Belajar", en: "Learning Materials", idDesc: "Konteks, ungkapan, dan catatan budaya.", enDesc: "Context, expressions, and culture notes." },
  { id: "Latihan", en: "Practice", idDesc: "Susun respons yang tepat untuk situasi.", enDesc: "Build the right response for a situation." },
  { id: "Simulasi Budaya", en: "Culture Simulation", idDesc: "Ambil keputusan di percakapan nyata.", enDesc: "Make decisions in a real conversation." },
  { id: "Kuis Akhir", en: "Final Quiz", idDesc: "Buktikan pemahamanmu, dapatkan cap.", enDesc: "Prove what you learned, earn a stamp." },
];

/** The four learning stages as numbered paper cards; columns set by caller. */
export function LearningStages({ isId, className }: { isId: boolean; className?: string }) {
  return (
    <ol className={cn("grid gap-3", className)}>
      {STAGES.map((s, i) => (
        <li key={s.en} className="surface-paper rounded-md p-4">
          <span className="num text-xs text-primary">0{i + 1}</span>
          <p className="mt-1 font-heading text-[0.95rem] font-semibold text-fg">{isId ? s.id : s.en}</p>
          <p className="mt-1 text-xs leading-relaxed text-text-muted">{isId ? s.idDesc : s.enDesc}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * Companion panel for the sign-up / sign-in pages: what the learner is
 * signing up for (the four-stage path, cultures on offer, a sample phrase),
 * so the form never sits alone in an empty viewport. Decorative only; every
 * fact here is also stated on the landing page.
 */
export function AuthShowcase({ isId, className }: AuthShowcaseProps) {
  return (
    <aside
      aria-label={isId ? "Tentang CultureBridge" : "About CultureBridge"}
      className={cn("relative flex flex-col justify-center gap-8 overflow-hidden px-8 py-12 xl:px-14", className)}
    >
      <div>
        <p className="kicker flex items-center gap-3">
          <span className="h-px w-8 bg-current" aria-hidden="true" />
          {isId ? "Atlas budaya" : "Culture atlas"}
        </p>
        <h2 className="display-lg mt-4 text-[2.1rem] text-fg xl:text-[2.4rem]">
          {isId ? "Belajar budaya lewat " : "Learn culture through "}
          <em className="text-primary">{isId ? "situasi nyata." : "real situations."}</em>
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-text-muted">
          {isId
            ? "Pahami kapan, mengapa, dan bagaimana sebuah ungkapan dipakai, bukan hanya artinya."
            : "Understand when, why, and how a phrase is used, not just what it means."}
        </p>
      </div>

      <LearningStages isId={isId} className="max-w-lg grid-cols-2" />

      <figure className="surface-print relative max-w-lg rounded-md p-5">
        <span className="stamp absolute right-4 top-4">{isId ? "Contoh" : "Sample"}</span>
        <p className="kicker">{isId ? "Jepang · Perkenalan" : "Japan · Introductions"}</p>
        <blockquote className="mt-3 font-heading text-xl text-fg" lang="ja">よろしくお願いします。</blockquote>
        <p className="mt-1 text-sm italic text-text-muted">Yoroshiku onegaishimasu</p>
        <figcaption className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-text-muted">
          {isId
            ? "Diucapkan saat hubungan baru dimulai: meminta niat baik dari lawan bicara. Tidak punya padanan langsung dalam bahasa Indonesia."
            : "Said when a new relationship begins: asking for the other person's goodwill. It has no direct English equivalent."}
        </figcaption>
      </figure>

      <div className="flex max-w-lg flex-wrap items-center gap-2">
        {CULTURES.map((c) => (
          <span key={c.code} className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs text-fg">
            <span className="num font-semibold text-primary">{c.code}</span>
            {isId ? c.id : c.en}
          </span>
        ))}
      </div>

      <Image
        src="/brand/culturebridge-logo.png"
        alt=""
        width={400}
        height={224}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-10 w-72 opacity-[0.07] select-none"
      />
    </aside>
  );
}
