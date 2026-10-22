"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "@/hooks/use-theme";
import { useLocale } from "@/components/locale-provider";
import type { ThemePreference } from "@/types";

type ReadingPreferences = { largerText: boolean; reducedMotion: boolean; highContrast: boolean };
const key = "culturebridge-reading-preferences";
const changed = "culturebridge-reading-preferences-change";
const defaults = JSON.stringify({ largerText: false, reducedMotion: false, highContrast: false });
let sessionPreferences = defaults;
function read() { try { return localStorage.getItem(key) ?? sessionPreferences; } catch { return sessionPreferences; } }
function store(preferences: ReadingPreferences) {
  sessionPreferences = JSON.stringify(preferences);
  try { localStorage.setItem(key, sessionPreferences); } catch { /* Use an in-memory preference when storage is blocked. */ }
}
function subscribe(callback: () => void) {
  window.addEventListener(changed, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(changed, callback); window.removeEventListener("storage", callback); };
}
function parse(raw: string): ReadingPreferences {
  try {
    const value = JSON.parse(raw);
    return { largerText: value.largerText === true, reducedMotion: value.reducedMotion === true, highContrast: value.highContrast === true };
  } catch { return JSON.parse(defaults); }
}

export function LearningPreferences() {
  const { locale, setLocale, isPending } = useLocale();
  const isId = locale === "id";
  const { theme, setTheme, mounted } = useTheme();
  const raw = useSyncExternalStore(subscribe, read, () => defaults);
  const preferences = parse(raw);
  const update = (name: keyof ReadingPreferences, checked: boolean) => {
    const next = { ...preferences, [name]: checked };
    store(next);
    document.documentElement.classList.toggle("larger-text", next.largerText);
    document.documentElement.classList.toggle("reduce-motion", next.reducedMotion);
    document.documentElement.classList.toggle("high-contrast", next.highContrast);
    window.dispatchEvent(new Event(changed));
  };
  const toggles: Array<{ name: keyof ReadingPreferences; label: string; hint: string }> = [
    { name: "largerText", label: isId ? "Teks lebih besar" : "Larger text", hint: isId ? "Perbesar ukuran dasar teks agar lebih mudah dibaca." : "Increase the base text size for more comfortable reading." },
    { name: "reducedMotion", label: isId ? "Kurangi gerakan" : "Reduce motion", hint: isId ? "Matikan animasi dekoratif. Preferensi sistem tetap dihormati." : "Disable decorative animations. Your system preference is always respected." },
    { name: "highContrast", label: isId ? "Kontras lebih tinggi" : "Higher contrast", hint: isId ? "Pertegas teks sekunder, garis, dan indikator fokus." : "Strengthen secondary text, borders, and focus indicators." },
  ];
  return (
    <section aria-labelledby="reading-preferences-title" className="mt-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <h2 id="reading-preferences-title" className="font-heading text-lg font-semibold text-fg">{isId ? "Belajar dengan nyaman" : "Learn comfortably"}</h2>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">{isId ? "Pengaturan tampilan disimpan di browser ini. Bahasa dan tema juga tersedia di navigasi utama." : "Display settings are saved in this browser. Language and theme are also available in the main navigation."}</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="preference-language" className="mb-2 block text-sm font-medium text-fg">{isId ? "Bahasa antarmuka" : "Interface language"}</label>
          <select id="preference-language" value={locale} disabled={isPending} onChange={event => setLocale(event.target.value === "en" ? "en" : "id")} className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-fg">
            <option value="id">Bahasa Indonesia</option><option value="en">English</option>
          </select>
        </div>
        <div>
          <label htmlFor="preference-theme" className="mb-2 block text-sm font-medium text-fg">{isId ? "Tema" : "Theme"}</label>
          <select id="preference-theme" value={mounted ? theme : "system"} onChange={event => setTheme(event.target.value as ThemePreference)} className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-fg">
            <option value="system">{isId ? "Ikuti sistem" : "System"}</option><option value="light">{isId ? "Terang" : "Light"}</option><option value="dark">{isId ? "Gelap" : "Dark"}</option>
          </select>
        </div>
      </div>
      <div className="mt-5 divide-y divide-border">
        {toggles.map(({ name, label, hint }) => <label key={name} className="flex min-h-14 cursor-pointer items-start gap-3 py-4">
          <input type="checkbox" checked={preferences[name]} onChange={event => update(name, event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
          <span><span className="block text-sm font-medium text-fg">{label}</span><span className="mt-1 block text-xs leading-relaxed text-text-muted">{hint}</span></span>
        </label>)}
      </div>
      <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-text-muted">{isId ? "Audio tidak diputar otomatis. Gunakan tombol putar ketika rekaman tersedia; ekspresi dan penjelasan tetap dapat dibaca tanpa audio. Word Builder dapat digunakan dengan klik, sentuh, atau keyboard tanpa perlu menyeret." : "Audio never autoplays. Use the play control when a recording is available; expressions and explanations remain readable without audio. Word Builder works with click, touch, or keyboard without dragging."}</p>
    </section>
  );
}
