import { cn } from "@/lib/utils";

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
