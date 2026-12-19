import type { Locale } from "@/lib/locale";

/** Difficulty levels come from the backend as lowercase English keys. */
const difficultyLabels: Record<string, { id: string; en: string }> = {
  beginner: { id: "Pemula", en: "Beginner" },
  intermediate: { id: "Menengah", en: "Intermediate" },
  advanced: { id: "Lanjutan", en: "Advanced" },
};

/** Formality levels come from the backend as lowercase English keys. */
const formalityLabels: Record<string, { id: string; en: string }> = {
  formal: { id: "Formal", en: "Formal" },
  neutral: { id: "Netral", en: "Neutral" },
  informal: { id: "Informal", en: "Informal" },
  casual: { id: "Santai", en: "Casual" },
};

export function labelDifficulty(value: string | null | undefined, locale: Locale): string {
  if (!value) return "";
  const entry = difficultyLabels[value.toLowerCase()];
  return entry ? entry[locale] : value;
}

export function labelFormality(value: string | null | undefined, locale: Locale): string {
  if (!value) return "";
  const entry = formalityLabels[value.toLowerCase()];
  return entry ? entry[locale] : value;
}
