"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { tx } from "@/lib/content-id";
import { cn } from "@/lib/utils";
import { completeChallenge } from "@/services/cross-cultural";
import type {
  ChallengeSituation,
  CrossCulturalChallenge,
  CrossCulturalResult,
  Suitability,
} from "./types";

type Phase = "intro" | "playing" | "submitting" | "result";

const suitabilityCopy: Record<Suitability, { id: string; en: string }> = {
  highly_appropriate: { id: "Sangat Sesuai", en: "Very Appropriate" },
  acceptable: { id: "Cukup Sesuai", en: "Acceptable" },
  less_appropriate: { id: "Bisa Lebih Tepat", en: "Could Be Better" },
};

const copy = {
  id: {
    start: "Mulai Tantangan",
    review: "Tinjau Tantangan",
    situationOf: (a: number, b: number) => `Situasi ${a} dari ${b}`,
    yourResponse: "Responsmu",
    why: "Kenapa?",
    cultureContexts: "Dua perspektif",
    crossCulturalNote: "Catatan Lintas Budaya",
    continue: "Lanjutkan",
    resultTitle: "Tantangan Lintas Budaya Selesai",
    mastered: "Yang Sudah Kamu Kuasai",
    revisit: "Yang Bisa Kamu Pelajari Lagi",
    rewardStamp: "Cap Tantangan diperoleh",
    rewardXp: (n: number) => `+${n} XP`,
    replayDone: "Kamu sudah menyelesaikan tantangan ini sebelumnya. Mengulang tidak menambah XP, tetapi tetap bagus untuk latihan.",
    viewPassport: "Lihat Paspor",
    backToChallenges: "Kembali ke Tantangan",
    errorSubmit: "Tantangan belum bisa diselesaikan. Coba kirim lagi — pilihanmu tidak akan hilang.",
    errorGeneric: "Terjadi kesalahan. Coba lagi.",
    allTopicsLabel: "Yang akan kamu latih",
    minutes: (n: number) => `±${n} menit`,
    progressLabel: "Kemajuan tantangan",
  },
  en: {
    start: "Start Challenge",
    review: "Review Challenge",
    situationOf: (a: number, b: number) => `Situation ${a} of ${b}`,
    yourResponse: "Your response",
    why: "Why?",
    cultureContexts: "Two perspectives",
    crossCulturalNote: "Cross-Cultural Note",
    continue: "Continue",
    resultTitle: "Cross-Cultural Challenge Completed",
    mastered: "What You Mastered",
    revisit: "What You Can Learn Again",
    rewardStamp: "Challenge stamp earned",
    rewardXp: (n: number) => `+${n} XP`,
    replayDone: "You already completed this challenge earlier. Replaying adds no XP, but it is still good practice.",
    viewPassport: "View Passport",
    backToChallenges: "Back to Challenges",
    errorSubmit: "The challenge could not be completed. Try sending again — your choices are not lost.",
    errorGeneric: "Something went wrong. Try again.",
    allTopicsLabel: "What you will practise",
    minutes: (n: number) => `about ${n} min`,
    progressLabel: "Challenge progress",
  },
};

function SuitabilityTag({ suitability, isId }: { suitability: Suitability; isId: boolean }) {
  const text = isId ? suitabilityCopy[suitability].id : suitabilityCopy[suitability].en;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-semibold",
        suitability === "highly_appropriate" && "border-primary text-primary",
        suitability === "acceptable" && "border-border-strong text-fg",
        suitability === "less_appropriate" && "border-border-strong text-text-muted"
      )}
    >
      <span aria-hidden="true">{suitability === "highly_appropriate" ? "✓" : suitability === "acceptable" ? "◎" : "○"}</span>
      {text}
    </span>
  );
}

function FeedbackCard({
  situation,
  choiceId,
  countryAName,
  countryBName,
  isId,
}: {
  situation: ChallengeSituation;
  choiceId: number;
  countryAName: string;
  countryBName: string;
  isId: boolean;
}) {
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    feedbackHeading.current?.focus();
  }, [choiceId]);

  const choice = situation.choices.find((c) => c.id === choiceId);
  if (!choice) return null;
  const text = (key: keyof (typeof copy)["id"]) => (isId ? copy.id[key] : copy.en[key]) as string;

  return (
    <section aria-label={text("why")} className="surface-paper rounded-lg p-5">
      <h3 ref={feedbackHeading} tabIndex={-1} aria-describedby={`challenge-feedback-response challenge-feedback-suitability${choice.feedback ? " challenge-feedback-explanation" : ""}`} className="text-xs font-semibold uppercase tracking-widest text-text-muted">{text("yourResponse")}</h3>
      <p id="challenge-feedback-response" className="mt-2 text-sm leading-relaxed text-fg">{choice.text}</p>
      <div id="challenge-feedback-suitability" className="mt-3">
        <SuitabilityTag suitability={choice.suitability} isId={isId} />
      </div>
      {choice.feedback && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-fg">{text("why")}</h3>
          <p id="challenge-feedback-explanation" className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-muted">{choice.feedback}</p>
        </div>
      )}
      {(situation.cultureAContext || situation.cultureBContext) && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-fg">{text("cultureContexts")}</h3>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            {[{ name: countryAName, context: situation.cultureAContext }, { name: countryBName, context: situation.cultureBContext }].map(
              (item, index) =>
                item.context ? (
                  <div key={index} className="min-w-0">
                    <p className="text-xs font-semibold text-primary">{item.name}</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-text-muted">{item.context}</p>
                  </div>
                ) : null
            )}
          </div>
        </div>
      )}
      {situation.note && (
        <div className="mt-4 border-l-2 border-coral pl-3">
          <h3 className="text-sm font-semibold text-fg">{text("crossCulturalNote")}</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-muted">{situation.note}</p>
        </div>
      )}
    </section>
  );
}

export function CrossCulturalPlayer({ challenge }: { challenge: CrossCulturalChallenge }) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const t = copy[isId ? "id" : "en"] as typeof copy.id;

  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [result, setResult] = useState<CrossCulturalResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (phase === "playing" || phase === "result") heading.current?.focus();
  }, [phase, index]);

  const topics = Array.from(new Set(challenge.situations.map(
    (s, i) => tx(s.title, locale).trim() || t.situationOf(i + 1, challenge.situations.length)
  )));

  const total = challenge.situations.length;
  const situation = challenge.situations[index] ?? null;
  const countryAName = tx(challenge.countryA?.name, locale);
  const countryBName = tx(challenge.countryB?.name, locale);
  const pairLabel = `${countryAName} × ${countryBName}`;
  const progress = Math.round((index / Math.max(total, 1)) * 100);

  const choose = (choiceId: number) => {
    if (!situation || revealed[situation.id]) return;
    setSelected((prev) => ({ ...prev, [situation.id]: choiceId }));
    setRevealed((prev) => ({ ...prev, [situation.id]: true }));
  };

  const advance = async () => {
    if (busy.current || !situation) return;
    busy.current = true;
    setError(null);
    try {
      if (index + 1 < total) {
        setIndex(index + 1);
        setPhase("playing");
      } else {
        setPhase("submitting");
        const answers = challenge.situations.map((s) => selected[s.id]).filter(Boolean);
        const data = await completeChallenge(challenge.slug, answers);
        setResult(data);
        setPhase("result");
      }
    } catch {
      setError(t.errorSubmit);
      setPhase("playing");
    } finally {
      busy.current = false;
    }
  };

  if (phase === "result" && result) {
    return (
      <div className="mx-auto min-w-0 w-full max-w-2xl break-words">
        <section aria-labelledby="challenge-result-title" className="surface-paper rounded-lg p-6 sm:p-8">
          <p className="kicker mb-2">{pairLabel}</p>
          <h2 id="challenge-result-title" ref={heading} tabIndex={-1} className="display-lg text-[1.75rem] text-fg sm:text-[2rem]">
            {t.resultTitle}
          </h2>
          {result.alreadyCompleted && <p className="mt-3 text-sm text-text-muted">{t.replayDone}</p>}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-fg">{t.mastered}</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-text-muted">
                {result.mastered.map((topic, i) => (
                  <li key={i} className="flex min-w-0 items-start gap-2"><span aria-hidden="true" className="shrink-0">✓</span><span className="min-w-0">{tx(topic, locale)}</span></li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-fg">{t.revisit}</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-text-muted">
                {result.revisit.map((topic, i) => (
                  <li key={i} className="flex min-w-0 items-start gap-2"><span aria-hidden="true" className="shrink-0">○</span><span className="min-w-0">{tx(topic, locale)}</span></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-border p-4">
            <p className="text-sm font-semibold text-fg">{t.rewardStamp}</p>
            <p className="mt-1 text-sm text-primary font-semibold">{t.rewardXp(result.xpAwarded)}</p>
            {result.unlockedAchievements.length > 0 && (
              <p className="mt-2 text-sm text-text-muted">
                {isId ? "Pencapaian baru: " : "New achievement: "}
                {result.unlockedAchievements.map((a) => tx(a.name, locale)).join(", ")}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/passport" className="inline-flex min-h-11 max-w-full items-center rounded-sm bg-primary px-6 py-2 text-sm font-semibold text-primary-ink hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
              {t.viewPassport}
            </Link>
            <Link href="/cross-cultural" className="inline-flex min-h-11 max-w-full items-center rounded-sm border border-border-strong px-6 py-2 text-sm font-semibold text-fg hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
              {t.backToChallenges}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (phase === "intro") {
    return (
      <div className="mx-auto min-w-0 w-full max-w-2xl break-words">
        <section className="surface-paper rounded-lg p-6 sm:p-8">
          <p className="kicker mb-2">{pairLabel}</p>
          <h2 className="display-lg text-[1.75rem] text-fg sm:text-[2rem]">{challenge.title || pairLabel}</h2>
          {challenge.description && <p className="mt-3 text-sm leading-relaxed text-text-muted">{challenge.description}</p>}
          <p className="mt-2 text-xs text-text-muted">{t.minutes(challenge.estimatedMinutes)}</p>
          {topics.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted">{t.allTopicsLabel}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <li key={topic} className="min-w-0 max-w-full rounded-sm border border-border px-2 py-1 text-xs font-medium text-fg">{topic}</li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={() => setPhase("playing")}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-6 text-sm font-semibold text-primary-ink hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
          >
            {challenge.completedAt ? t.review : t.start}
          </button>
        </section>
      </div>
    );
  }

  // Playing + submitting share the situation view.
  if (!situation) return null;

  return (
    <div className="mx-auto min-w-0 w-full max-w-2xl break-words">
      <div className="mb-5">
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-xs font-semibold text-text-muted">{t.situationOf(index + 1, total)}</p>
          <p className="text-xs text-text-muted">{pairLabel}</p>
        </div>
        <div role="progressbar" aria-label={t.progressLabel} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
          <div className="h-full rounded-full bg-primary/70" style={{ width: `${Math.max(progress, 4)}%` }} />
        </div>
      </div>

      <section className="surface-paper rounded-lg p-5 sm:p-6">
        <h2 ref={heading} tabIndex={-1} className="font-heading text-lg font-semibold text-fg">{tx(situation.title, locale).trim() || t.situationOf(index + 1, total)}</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-fg">{situation.situation}</p>

        <div role="group" aria-label={isId ? "Pilihan tanggapan" : "Response choices"} className="mt-5 grid gap-3">
          {situation.choices.map((choice) => {
            const isChosen = revealed[situation.id] && selected[situation.id] === choice.id;
            const isDimmed = revealed[situation.id] && !isChosen;
            return (
              <button
                key={choice.id}
                type="button"
                disabled={Boolean(revealed[situation.id]) || phase === "submitting"}
                aria-pressed={Boolean(isChosen)}
                onClick={() => choose(choice.id)}
                className={cn(
                  "min-h-11 min-w-0 rounded-lg border p-4 text-left text-sm leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                  isChosen ? "border-primary bg-surface" : "border-border bg-surface hover:border-border-strong",
                  isDimmed && "opacity-60"
                )}
              >
                {choice.text}
              </button>
            );
          })}
        </div>

        {revealed[situation.id] && (
          <div className="mt-5">
            <FeedbackCard
              situation={situation}
              choiceId={selected[situation.id]}
              countryAName={countryAName}
              countryBName={countryBName}
              isId={isId}
            />
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-coral">
            {error}
          </p>
        )}

        {(revealed[situation.id] || error) && (
          <div className="mt-5">
            <button
              type="button"
              onClick={advance}
              disabled={!revealed[situation.id] || phase === "submitting"}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-6 text-sm font-semibold text-primary-ink hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 sm:w-auto"
            >
              {phase === "submitting" ? (isId ? "Menyelesaikan…" : "Completing…") : t.continue}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
