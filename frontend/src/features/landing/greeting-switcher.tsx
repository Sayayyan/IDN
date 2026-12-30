"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Greeting = { code: string; country: string; phrase: string; reading: string; meaning: string; note: string };

const greetings: Record<"id" | "en", Greeting[]> = {
  id: [
    { code: "ID", country: "Indonesia", phrase: "Selamat pagi, Bu.", reading: "se-la-mat pa-gi", meaning: "Selamat pagi, Ibu.", note: "Menyebut \"Bu\" atau \"Pak\" menunjukkan hormat kepada guru dan orang yang lebih tua." },
    { code: "JP", country: "Jepang", phrase: "おはようございます", reading: "Ohayō gozaimasu", meaning: "Selamat pagi (sopan).", note: "Versi santai \"ohayō\" hanya untuk teman dekat; kepada guru pakai bentuk lengkap." },
    { code: "KR", country: "Korea Selatan", phrase: "안녕하세요", reading: "Annyeonghaseyo", meaning: "Halo (sopan).", note: "Akhiran \"-yo\" menjaga kesopanan; \"annyeong\" saja terdengar terlalu akrab kepada orang baru." },
    { code: "GB", country: "Britania Raya", phrase: "Good morning, Miss Clarke.", reading: "good MOR-ning", meaning: "Selamat pagi, Bu Clarke.", note: "Di sekolah, guru biasanya disapa dengan Mr, Mrs, Ms, atau Miss dan nama keluarga." },
  ],
  en: [
    { code: "ID", country: "Indonesia", phrase: "Selamat pagi, Bu.", reading: "se-la-mat pa-gi", meaning: "Good morning, Ma'am.", note: "Adding \"Bu\" or \"Pak\" shows respect to teachers and older people." },
    { code: "JP", country: "Japan", phrase: "おはようございます", reading: "Ohayō gozaimasu", meaning: "Good morning (polite).", note: "The casual \"ohayō\" is for close friends; use the full form with teachers." },
    { code: "KR", country: "South Korea", phrase: "안녕하세요", reading: "Annyeonghaseyo", meaning: "Hello (polite).", note: "The \"-yo\" ending keeps it polite; plain \"annyeong\" sounds too familiar with new people." },
    { code: "GB", country: "United Kingdom", phrase: "Good morning, Miss Clarke.", reading: "good MOR-ning", meaning: "Good morning, Miss Clarke.", note: "At school, teachers are usually called Mr, Mrs, Ms, or Miss with their family name." },
  ],
};

/** Hero toy: pick a culture and see how "good morning, teacher" changes. */
export function GreetingSwitcher({ locale }: { locale: "id" | "en" }) {
  const list = greetings[locale];
  const [index, setIndex] = useState(1);
  const g = list[index];
  const isId = locale === "id";

  return (
    <div className="mx-auto w-full max-w-2xl">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-text-subtle">
        {isId ? "Coba: sapa gurumu di pagi hari" : "Try it: greet your teacher in the morning"}
      </p>
      <div role="tablist" aria-label={isId ? "Pilih budaya" : "Choose a culture"} className="mt-3 flex flex-wrap justify-center gap-2">
        {list.map((item, i) => (
          <button
            key={item.code}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls="greeting-panel"
            onClick={() => setIndex(i)}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              i === index ? "border-fg bg-fg text-bg" : "border-border-strong bg-surface text-fg hover:-translate-y-px hover:border-fg"
            )}
          >
            <span className="num text-[0.7rem] opacity-70">{item.code}</span>
            {item.country}
          </button>
        ))}
      </div>
      <div
        id="greeting-panel"
        role="tabpanel"
        aria-live="polite"
        key={g.code}
        className="mt-5 animate-[greeting-in_320ms_ease-out] rounded-2xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-md)]"
      >
        <p lang={g.code === "JP" ? "ja" : g.code === "KR" ? "ko" : undefined} className="break-words font-heading text-3xl font-semibold text-fg sm:text-4xl">
          {g.phrase}
        </p>
        <p className="mt-1 text-sm italic text-text-muted">{g.reading}</p>
        <p className="mt-3 text-sm text-fg">
          <span className="font-semibold">{isId ? "Arti: " : "Meaning: "}</span>
          {g.meaning}
        </p>
        <p className="mx-auto mt-3 max-w-md border-t border-border pt-3 text-sm leading-relaxed text-text-muted">{g.note}</p>
      </div>
    </div>
  );
}
