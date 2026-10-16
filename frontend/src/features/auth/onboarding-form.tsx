"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import type { Country, LearningGoal } from "@/types";
import { useLocale } from "@/components/locale-provider";

export function OnboardingForm({ countries }: { countries: Country[] }) {
  const router = useRouter();
  const { locale } = useLocale();
  const isId = locale === "id";
  const learningGoals: Array<{ value: LearningGoal; label: string; desc: string }> = isId
    ? [
        { value: "study", label: "Studi", desc: "Tujuan akademik atau terkait sekolah." },
        { value: "travel", label: "Perjalanan", desc: "Persiapan untuk mengunjungi suatu negara." },
        { value: "friends", label: "Mencari Teman", desc: "Terhubung dengan orang dari budaya lain." },
        { value: "cultural_exploration", label: "Eksplorasi Budaya", desc: "Rasa ingin tahu tentang kehidupan orang lain." },
      ]
    : [
        { value: "study", label: "Study", desc: "Academic or school-related goals." },
        { value: "travel", label: "Travel", desc: "Preparing to visit a country." },
        { value: "friends", label: "Making Friends", desc: "Connect with people from other cultures." },
        { value: "cultural_exploration", label: "Cultural Exploration", desc: "Curiosity about how others live." },
      ];
  const [step, setStep] = useState(0);
  const [originId, setOriginId] = useState<number | null>(null);
  const [interestIds, setInterestIds] = useState<number[]>([]);
  const [goal, setGoal] = useState<LearningGoal | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleInterest(id: number) {
    setInterestIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleFinish() {
    if (!goal) {
      setError(isId ? "Silakan pilih tujuan belajar." : "Please choose a learning goal.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originCountryId: originId,
          cultureInterestIds: interestIds,
          learningGoal: goal,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? (isId ? "Gagal menyimpan onboarding." : "Failed to save onboarding."));
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(isId ? "Terjadi masalah jaringan. Silakan coba lagi." : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const steps = isId ? ["Asal", "Minat", "Tujuan"] : ["Origin", "Interests", "Goal"];

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Selamat datang di CultureBridge" : "Welcome to CultureBridge"}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId ? "Mari sesuaikan perjalanan Anda. Proses ini kurang dari satu menit." : "Let's personalize your journey. This takes less than a minute."}
        </p>
      </header>

      <nav aria-label={isId ? "Progres" : "Progress"} className="mb-8">
        <ol className="flex items-center gap-2 text-xs">
          {steps.map((label, i) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full border ${
                  i <= step
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-text-subtle"
                }`}
                aria-current={i === step ? "step" : undefined}
              >
                {i + 1}
              </span>
              <span className={i <= step ? "text-fg" : "text-text-subtle"}>{label}</span>
              {i < steps.length - 1 && (
                <span aria-hidden="true" className="mx-1 text-text-subtle">—</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

      {step === 0 && (
        <section aria-labelledby="origin-title" className="flex flex-col gap-4">
          <h2 id="origin-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Dari mana asal Anda?" : "Where are you from?"}
          </h2>
          <p className="text-sm text-text-muted">
            {isId ? "Ini membantu kami memahami titik awal Anda. Bagian ini dapat dilewati." : "This helps us understand your starting point. You can skip this."}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {countries.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setOriginId(c.id)}
                aria-pressed={originId === c.id}
                className={`flex flex-col items-center gap-2 rounded-md border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  originId === c.id ? "border-primary bg-primary/5" : "border-border hover:bg-surface-elevated"
                }`}
              >
                <span className="text-3xl" aria-hidden="true">{c.flagEmoji}</span>
                <span className="text-xs font-medium text-fg">{c.name}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(0)}>{isId ? "Lewati" : "Skip"}</Button>
            <Button onClick={() => setStep(1)}>{isId ? "Lanjut" : "Continue"}</Button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section aria-labelledby="interests-title" className="flex flex-col gap-4">
          <h2 id="interests-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Budaya mana yang menarik bagi Anda?" : "Which cultures interest you?"}
          </h2>
          <p className="text-sm text-text-muted">
            {isId ? "Pilih sebanyak yang Anda inginkan. Kami akan merekomendasikan perjalanan berdasarkan pilihan ini." : "Pick any number. We'll recommend journeys based on these."}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {countries.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleInterest(c.id)}
                aria-pressed={interestIds.includes(c.id)}
                className={`flex flex-col items-center gap-2 rounded-md border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  interestIds.includes(c.id) ? "border-primary bg-primary/5" : "border-border hover:bg-surface-elevated"
                }`}
              >
                <span className="text-3xl" aria-hidden="true">{c.flagEmoji}</span>
                <span className="text-xs font-medium text-fg">{c.name}</span>
                {interestIds.includes(c.id) && (
                  <Badge variant="primary">{isId ? "Dipilih" : "Selected"}</Badge>
                )}
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(0)}>{isId ? "Kembali" : "Back"}</Button>
            <Button onClick={() => setStep(2)}>{isId ? "Lanjut" : "Continue"}</Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="goal-title" className="flex flex-col gap-4">
          <h2 id="goal-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Apa tujuan utama Anda?" : "What's your main goal?"}
          </h2>
          <p className="text-sm text-text-muted">
            {isId ? "Pilihan ini membantu kami menentukan perjalanan yang direkomendasikan." : "This shapes the journeys we recommend to you."}
          </p>
          <div className="flex flex-col gap-2">
            {learningGoals.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setGoal(g.value)}
                aria-pressed={goal === g.value}
                className={`flex items-start gap-3 rounded-md border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  goal === g.value ? "border-primary bg-primary/5" : "border-border hover:bg-surface-elevated"
                }`}
              >
                <div className="flex-1">
                  <p className="font-medium text-fg">{g.label}</p>
                  <p className="text-xs text-text-muted">{g.desc}</p>
                </div>
                {goal === g.value && <Badge variant="primary">{isId ? "Dipilih" : "Selected"}</Badge>}
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>{isId ? "Kembali" : "Back"}</Button>
            <Button onClick={handleFinish} isLoading={loading}>
              {isId ? "Mulai perjalanan saya" : "Start my journey"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
