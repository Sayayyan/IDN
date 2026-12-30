import { cn } from "@/lib/utils";

interface OnboardingAsideProps {
  isId: boolean;
  className?: string;
}

const WHY = [
  {
    id: ["Asal", "Kami membandingkan budaya baru dengan kebiasaan yang sudah kamu kenal."],
    en: ["Origin", "We compare new cultures with the habits you already know."],
  },
  {
    id: ["Minat", "Budaya pilihanmu muncul lebih dulu di dashboard dan Jelajah."],
    en: ["Interests", "Cultures you pick show up first on your dashboard and in Explore."],
  },
  {
    id: ["Tujuan", "Rekomendasi journey disesuaikan dengan alasanmu belajar."],
    en: ["Goal", "Journey recommendations follow why you are learning."],
  },
];

const NEXT = [
  { id: "Pilih satu budaya sebagai Culture Path aktif", en: "Pick one culture as your active Culture Path" },
  { id: "Selesaikan Bahan Belajar, Latihan, Simulasi, dan Kuis", en: "Finish Materials, Practice, Simulation, and Quiz" },
  { id: "Kumpulkan XP, pencapaian, dan cap di Paspor Budaya", en: "Collect XP, achievements, and Culture Passport stamps" },
];

/** Side panel on onboarding: why each step is asked and what happens after. */
export function OnboardingAside({ isId, className }: OnboardingAsideProps) {
  return (
    <aside aria-label={isId ? "Tentang orientasi" : "About onboarding"} className={cn("flex flex-col gap-5", className)}>
      <section className="surface-paper rounded-lg p-5">
        <p className="kicker">{isId ? "Kenapa kami bertanya" : "Why we ask"}</p>
        <ol className="mt-4 flex flex-col gap-4">
          {WHY.map((w, i) => {
            const [title, desc] = isId ? w.id : w.en;
            return (
              <li key={title} className="flex gap-3">
                <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-[0.7rem] text-primary">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-fg">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{desc}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 border-t border-border pt-3 text-xs text-text-subtle">
          {isId ? "Semua jawaban bisa diubah kapan saja di Profil." : "You can change every answer later in Profile."}
        </p>
      </section>

      <section className="surface-print relative rounded-lg p-5">
        <span className="stamp absolute right-4 top-4">{isId ? "Paspor" : "Passport"}</span>
        <p className="kicker">{isId ? "Setelah ini" : "What comes next"}</p>
        <ul className="mt-4 flex flex-col gap-3">
          {NEXT.map((n) => (
            <li key={n.en} className="flex items-start gap-2.5 text-sm text-fg">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              {isId ? n.id : n.en}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
