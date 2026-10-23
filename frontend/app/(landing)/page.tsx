import Link from "next/link";
import { Flag } from "@/components/ui/flag";
import { Logo } from "@/components/layout/logo";
import { Reveal } from "@/components/reveal";
import { tx } from "@/lib/content-id";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import type { Country, Journey } from "@/types";

export const dynamic = "force-dynamic";

const landingCopy = {
  id: {
    steps: [
      ["Pilih budaya", "Mulai dari negara dan situasi yang ingin kamu pahami."],
      ["Pelajari konteks", "Kenali ekspresi, tingkat formalitas, dan alasan di baliknya."],
      ["Masuk ke situasi", "Hadapi percakapan interaktif yang dekat dengan kehidupan nyata."],
      ["Ambil keputusan", "Pilih responsmu dan lihat bagaimana alur cerita berkembang."],
      ["Pahami dampaknya", "Dapatkan umpan balik yang menjelaskan nuansa setiap pilihan."],
      ["Lihat perkembangan", "Simpan progres, kumpulkan XP, dan buka pencapaian budaya."],
    ],
    catalog: {
      cultures: ["Budaya dipublikasikan", "Budaya yang saat ini tersedia di katalog."],
      journeys: ["Perjalanan dipublikasikan", "Perjalanan belajar yang saat ini tersedia di katalog."],
      unavailable: "Belum tersedia",
    },
    feedback: ["Umpan balik", "Belajar dari pilihan", "Pahami konteks budaya di balik setiap respons."],
  },
  en: {
    steps: [
      ["Choose a culture", "Start with a country and situation you want to understand."],
      ["Learn the context", "Discover expressions, formality, and the reasons behind them."],
      ["Enter the situation", "Practice through interactive conversations inspired by real life."],
      ["Make a decision", "Choose your response and see how the story develops."],
      ["Understand the impact", "Receive feedback that explains the nuance of each choice."],
      ["Review your progress", "Save progress, collect XP, and unlock cultural achievements."],
    ],
    catalog: {
      cultures: ["Published cultures", "Cultures currently available in the catalog."],
      journeys: ["Published journeys", "Learning journeys currently available in the catalog."],
      unavailable: "Unavailable",
    },
    feedback: ["Feedback", "Learn from choices", "Understand the cultural context behind each response."],
  },
} as const;

function SparkIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 2l1.5 5.5L19 9l-5.5 1.5L12 16l-1.5-5.5L5 9l5.5-1.5L12 2Z" />
      <path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" />
    </svg>
  );
}

function HeroPreview({ isId }: { isId: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mr-0">
      <div className="surface-print relative -rotate-[0.5deg] rounded-lg p-5 pb-6 transition-transform duration-300 hover:rotate-0">
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className="kicker kicker-ink pt-1">{isId ? "Contoh situasi" : "Example situation"}</span>
          <span className="shrink-0 -rotate-[3deg] rounded-xs border border-primary/70 px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-primary">
            {isId ? "Misi budaya" : "Culture mission"}
          </span>
        </div>
        <div aria-hidden="true" className="mb-4 h-px w-full bg-border" />

        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border border-border-strong bg-surface-alt font-heading text-sm font-semibold text-fg">
            H
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-text-subtle">
              Haruto · {isId ? "teman sekelas" : "classmate"}
            </p>
            <p className="mt-1 font-heading text-xl leading-tight tracking-tight text-fg">はじめまして。</p>
            <p className="mt-1 text-xs italic text-text-muted">
              Hajimemashite: {isId ? "Senang bertemu denganmu." : "Nice to meet you."}
            </p>
          </div>
        </div>

        <p className="kicker mb-2">{isId ? "Apa responsmu?" : "How would you respond?"}</p>
        <div className="space-y-2">
          <div className="flex items-center gap-3 rounded-xs border border-primary bg-primary/[0.07] px-3 py-2.5 text-xs text-fg shadow-[inset_2px_0_0_var(--primary)]">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-primary font-mono text-[0.5625rem] font-bold text-primary-ink">
              A
            </span>
            {isId ? "Membungkuk ringan dan memperkenalkan diri dengan sopan." : "Bow slightly and introduce yourself politely."}
          </div>
          <div className="flex cursor-pointer items-center gap-3 rounded-xs border border-border-strong px-3 py-2.5 text-xs text-fg/80 transition-colors hover:border-fg hover:bg-surface-alt hover:text-fg">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-border-strong font-mono text-[0.5625rem] font-bold text-fg">
              B
            </span>
            {isId ? "Tersenyum dan langsung menggunakan sapaan santai." : "Smile and immediately use a casual greeting."}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
          <p className="max-w-[14rem] text-[0.6875rem] leading-relaxed text-text-muted">
            {isId ? "Dinilai lewat rasa hormat, komunikasi, adaptasi, dan pengetahuan budaya." : "Reviewed through respect, communication, adaptability, and cultural knowledge."}
          </p>
          <Link
            href="/scenarios/1"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-border-strong px-2.5 py-1.5 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-bg"
          >
            {isId ? "Coba" : "Try"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function CountryItem({ country, isId }: { country: Country; isId: boolean }) {
  const locale = isId ? "id" : "en";
  const description = tx(country.introduction ?? "", locale) || "";

  return (
    <Link
      href={`/explore/${country.slug}`}
      className="group flex h-full flex-col border-t-2 border-fg pt-4 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="mb-4 flex items-start justify-between">
        <Flag slug={country.slug} emoji={country.flagEmoji} size={40} />
        <span className="num text-[0.625rem] uppercase tracking-[0.14em] text-text-subtle">
          {String(country.journeyCount ?? 0).padStart(2, "0")}
        </span>
      </div>
      <h3 className="font-heading text-2xl font-semibold leading-tight tracking-[-0.015em] text-fg group-hover:text-primary">
        {tx(country.name, locale)}
      </h3>
      <p className="mt-2 min-h-16 flex-1 text-[0.8125rem] leading-[1.65] text-text-muted">{description}</p>
      <p className="mt-5 flex items-center justify-between border-t border-border pt-2.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-text-subtle">
        <span>
          {country.journeyCount ?? 0} {isId ? "perjalanan" : "journeys"}
        </span>
        <span aria-hidden="true" className="text-primary opacity-0 transition-opacity group-hover:opacity-100">→</span>
      </p>
    </Link>
  );
}

function FeaturedJourney({ journey, isId }: { journey: Journey; isId: boolean }) {
  const locale = isId ? "id" : "en";
  const title = tx(journey.title, locale);
  const slug = journey.slug;
  const description = tx(journey.description, locale);

  return (
    <section id="journey" className="border-t border-border py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="kicker mb-2 flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-border-strong" />
              {isId ? "Contoh perjalanan" : "Featured journey"}
            </p>
            <h2 className="display-lg text-3xl text-fg sm:text-4xl">
              {journey.country && <>{tx(journey.country.name, locale)} · </>}
              {title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">{description}</p>
          </div>
          <Link
            href={`/journeys/${slug}`}
            className="inline-flex w-fit items-center gap-2 rounded-sm border border-fg px-4 py-2 text-xs font-semibold text-fg transition-colors hover:bg-fg hover:text-bg"
          >
            {isId ? "Lihat perjalanan" : "View journey"}
          </Link>
        </div>

        <div className="surface-paper grid min-h-[25rem] overflow-hidden rounded-lg lg:grid-cols-[0.82fr_1.18fr]">
          <div className="flex flex-col justify-between border-b border-border p-6 sm:p-9 lg:border-b-0 lg:border-r">
            <div>
              <div className="mb-8 flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">{journey.country?.flagEmoji}</span>
                <span className="kicker">{isId ? "Topik belajar" : "Learning topics"}</span>
              </div>
              <ul className="mt-4">
                {(isId
                  ? ["Sapaan dan perkenalan diri", "Formalitas dalam hubungan baru", "Bahasa tubuh dan gestur hormat", "Respons dalam skenario sekolah"]
                  : ["Greetings and self-introductions", "Formality in new relationships", "Body language and respectful gestures", "Responses in a school scenario"]
                ).map((item, index) => (
                  <li key={item} className="flex items-baseline gap-4 border-b border-border py-3 text-sm text-fg last:border-b-0">
                    <span className="num shrink-0 text-[0.625rem] text-primary">0{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={`/journeys/${slug}`}
              className="mt-9 inline-flex w-fit items-center gap-2 border-b border-fg pb-1 text-xs font-semibold text-fg transition-colors hover:border-primary hover:text-primary"
            >
              {isId ? "Mulai preview" : "Start preview"}
            </Link>
          </div>

          <div className="relative flex flex-col justify-center bg-surface-alt p-6 sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, color-mix(in srgb, var(--border-strong) 22%, transparent) 0 1px, transparent 1px 14px)",
              }}
            />
            <div className="surface-plate relative mx-auto w-full max-w-lg rounded-sm p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
                <div>
                  <p className="kicker">{isId ? "Contoh situasi" : "Example situation"}</p>
                  <p className="mt-1 font-heading text-base font-semibold text-fg">
                    {isId ? "Hari pertama di sekolah" : "First day at school"}
                  </p>
                </div>
                <span className="stamp">{isId ? "Skenario" : "Scenario"}</span>
              </div>
              <p className="text-[0.9375rem] leading-relaxed text-fg">
                {isId ? "Seorang teman sekelas menghampirimu. Bagaimana kamu membuka percakapan tanpa terdengar terlalu santai?" : "A classmate approaches you. How do you open the conversation without sounding too casual?"}
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xs border border-primary bg-primary/[0.07] p-3 text-xs font-medium text-fg shadow-[inset_2px_0_0_var(--primary)]">
                  {isId ? "Gunakan sapaan formal" : "Use a formal greeting"}
                </div>
                <div className="rounded-xs border border-border p-3 text-xs text-text-muted">
                  {isId ? "Langsung panggil nama depan" : "Immediately use their first name"}
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3 border-t border-border pt-4">
                <span className="mt-0.5 text-primary"><SparkIcon /></span>
                <p className="text-xs leading-relaxed text-text-muted">
                  <strong className="font-semibold text-fg">{isId ? "Wawasan budaya:" : "Cultural insight:"}</strong>{" "}
                  {isId ? "saat hubungan belum dekat, bentuk yang lebih formal umumnya menjadi pilihan yang aman." : "when a relationship is not yet close, a more formal form is generally the safer choice."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function LandingPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const copy = landingCopy[locale];
  const steps = copy.steps.map(([title, body], index) => ({ number: `0${index + 1}`, title, body }));
  let countries: Country[] = [];
  let journeys: Journey[] = [];
  let loadError = false;

  try {
    [countries, journeys] = await Promise.all([
      contentApi.countries(),
      contentApi.journeys(),
    ]);
  } catch {
    loadError = true;
  }

  const featuredJourney = journeys.find((journey) => journey.slug === "meeting-new-people-japan") ?? journeys[0] ?? null;
  const statItems = [
    {
      value: loadError ? copy.catalog.unavailable : countries.length.toLocaleString(isId ? "id-ID" : "en-US"),
      label: copy.catalog.cultures[0],
      body: copy.catalog.cultures[1],
    },
    {
      value: loadError ? copy.catalog.unavailable : journeys.length.toLocaleString(isId ? "id-ID" : "en-US"),
      label: copy.catalog.journeys[0],
      body: copy.catalog.journeys[1],
    },
    { value: copy.feedback[0], label: copy.feedback[1], body: copy.feedback[2] },
  ];

  return (
    <div className="text-fg">
      <section className="relative overflow-hidden border-b border-border py-12 sm:py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] border-l border-border bg-surface-alt/55 lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] opacity-70 lg:block"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--border-strong) 26%, transparent) 0 1px, transparent 1px 16px)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="kicker flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-px w-8 bg-primary" />
              {isId ? "Atlas budaya · belajar lewat situasi" : "Cultural atlas · learn through situations"}
            </p>
            <h1 className="display-xl mt-6 text-[2.5rem] text-fg sm:text-[3.4rem] lg:text-[3.9rem]">
              {isId ? "Tahu bahasanya belum berarti tahu cara " : "Knowing the language does not mean knowing how to "}
              <span className="italic text-primary">{isId ? "berkomunikasi." : "communicate."}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[0.9375rem] leading-7 text-text-muted">
              {isId ? "CultureBridge mengajarkan bahasa di dalam situasi nyata, agar kamu memahami bukan hanya arti kata, tetapi juga kapan, mengapa, dan bagaimana menggunakannya." : "CultureBridge teaches language through real situations, so you understand not only what words mean, but when, why, and how to use them."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/#cultures"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-primary-dark/60 bg-primary px-6 py-3 text-sm font-semibold text-primary-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.22),var(--shadow-xs)] transition-transform duration-200 hover:-translate-y-px hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {isId ? "Mulai menjelajah" : "Start exploring"}
              </Link>
              <Link
                href="/scenarios/1"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-border-strong px-5 py-3 text-sm font-semibold text-fg transition-colors hover:border-fg hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {isId ? "Coba skenario gratis" : "Try a free scenario"}
              </Link>
            </div>
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-text-subtle">
              <span>{isId ? "Gratis untuk mulai" : "Free to start"}</span>
              <span aria-hidden="true">·</span>
              <span>{isId ? "Tanpa kartu kredit" : "No credit card"}</span>
              <span aria-hidden="true">·</span>
              <span>{isId ? "Demo tanpa login" : "Demo without login"}</span>
            </p>
          </div>
          <HeroPreview isId={isId} />
        </div>
      </section>

      <section id="cultures" className="border-b border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="mb-9 flex items-end justify-between gap-6">
              <div>
                <p className="kicker mb-2 flex items-center gap-2">
                  <span aria-hidden="true" className="inline-block h-px w-6 bg-border-strong" />
                  {isId ? "Katalog" : "Catalogue"}
                </p>
                <h2 className="display-lg text-3xl text-fg sm:text-4xl">
                  {isId ? "Budaya mana yang ingin kamu pahami?" : "Which culture do you want to understand?"}
                </h2>
              </div>
              <Link href="/#cultures" className="hidden items-center gap-2 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-fg hover:text-primary sm:inline-flex">
                {isId ? "Lihat semua budaya" : "View all cultures"}
              </Link>
            </div>
          </Reveal>

          {loadError ? (
            <div role="alert" className="border-y border-border py-8 text-sm text-text-muted">
              {isId ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini." : "Cultures could not be loaded. Make sure the backend service is running, then refresh this page."}
            </div>
          ) : countries.length === 0 ? (
            <div className="border-y border-border py-8 text-sm text-text-muted">{isId ? "Belum ada budaya yang dipublikasikan." : "No cultures have been published yet."}</div>
          ) : (
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {countries.slice(0, 4).map((country, i) => (
                <Reveal key={country.id} delay={(i % 4) * 70}>
                  <CountryItem country={country} isId={isId} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="border-t border-border bg-surface-alt/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="kicker mb-2 flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-border-strong" />
              {isId ? "Cara kerja" : "How it works"}
            </p>
            <h2 className="display-lg max-w-2xl text-3xl text-fg sm:text-4xl">
              {isId ? "Satu alur yang berulang di setiap situasi" : "One learning loop in every situation"}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-muted">
              {isId ? "Belajar bergerak dari konteks menuju keputusan, lalu kembali sebagai pemahaman yang bisa digunakan." : "Learning moves from context to decisions, then returns as understanding you can use."}
            </p>
          </Reveal>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, i) => (
              <Reveal
                as="li"
                key={step.number}
                delay={(i % 3) * 80}
                className="group flex flex-col bg-card p-5 transition-colors hover:bg-surface"
              >
                <div className="flex items-baseline gap-3">
                  <span className="num text-[0.6875rem] font-semibold tracking-[0.1em] text-primary">{step.number}</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                </div>
                <h3 className="mt-3 font-heading text-lg font-semibold text-fg">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-text-muted">{step.body}</p>
              </Reveal>
            ))}
          </ol>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Reveal delay={0} className="surface-paper rounded-lg p-6 sm:p-8">
              <p className="kicker mb-4 flex items-center gap-2 text-primary">
                <SparkIcon />
                {isId ? "Prinsip" : "Principle"}
              </p>
              <h3 className="font-heading text-xl font-semibold text-fg">{isId ? "Bukan benar atau salah" : "Not simply right or wrong"}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-text-muted">
                {isId ? <>Respons dinilai sebagai <em>great</em>, <em>good</em>, atau <em>could be better</em>, karena komunikasi budaya jarang sesederhana pilihan biner.</> : <>Responses are described as <em>great</em>, <em>good</em>, or <em>could be better</em>, because cultural communication is rarely binary.</>}
              </p>
            </Reveal>
            <Reveal delay={120} className="surface-paper rounded-lg p-6 sm:p-8">
              <p className="kicker mb-4 flex items-center gap-2 text-primary">
                <SparkIcon />
                {isId ? "Prinsip" : "Principle"}
              </p>
              <h3 className="font-heading text-xl font-semibold text-fg">{isId ? "Konteks selalu menyertai" : "Context always matters"}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-text-muted">
                {isId ? "Setiap wawasan membahas pola umum, bukan stereotip. Individu, hubungan, dan situasi tetap menentukan cara terbaik untuk merespons." : "Every insight discusses common patterns, not stereotypes. People, relationships, and situations still shape the best response."}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {featuredJourney && (
        <Reveal>
          <FeaturedJourney journey={featuredJourney} isId={isId} />
        </Reveal>
      )}

      <section id="impact" className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="kicker mb-2 flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-border-strong" />
              {isId ? "Katalog saat ini" : "Current catalogue"}
            </p>
            <h2 className="display-lg max-w-2xl text-3xl text-fg sm:text-4xl">
              {isId ? "Jelajahi katalog, belajar dari setiap pilihan" : "Explore the catalog, learn from every choice"}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-muted">
              {isId ? "Jumlah di bawah berasal dari katalog yang dipublikasikan, bukan statistik aktivitas pengguna. Pelajari konteks dan tinjau umpan balik dari pilihanmu." : "The counts below come from the published catalog, not user activity statistics. Learn the context and review feedback on your choices."}
            </p>
          </Reveal>

          <Reveal delay={100}>
            <dl className="mt-11 grid gap-8 border-t-2 border-fg pt-6 sm:grid-cols-3">
              {statItems.map((item) => (
                <div key={item.label}>
                  <dd className="num text-4xl font-semibold tracking-[-0.03em] text-fg">{item.value}</dd>
                  <dt className="mt-3 font-heading text-base font-semibold text-fg">{item.label}</dt>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-muted">{item.body}</p>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="start-today-title" className="border-t border-border py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="surface-print flex flex-col justify-between gap-7 rounded-lg p-6 md:flex-row md:items-center sm:p-9">
              <div>
                <p className="kicker mb-2">{isId ? "Mulai hari ini" : "Start today"}</p>
                <h2 id="start-today-title" className="display-lg text-2xl text-fg sm:text-3xl">
                  {isId ? "Mulai dengan satu situasi hari ini" : "Start with one situation today"}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
                  {isId ? "Pilih sebuah budaya, coba skenario interaktif, dan mulai memahami cara manusia terhubung di balik kata-kata." : "Choose a culture, try an interactive scenario, and begin understanding how people connect beyond words."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/scenarios/1"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-primary-dark/60 bg-primary px-6 py-3 text-sm font-semibold text-primary-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform hover:-translate-y-px hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {isId ? "Coba gratis" : "Try for free"}
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-border-strong bg-card px-6 py-3 text-sm font-semibold text-fg transition-colors hover:border-fg hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {isId ? "Buat akun gratis" : "Create free account"}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-border bg-surface-alt/60 text-fg">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-12 sm:px-8">
          <div className="flex flex-col gap-9 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-sm">
              <Logo className="gap-2.5 [&_svg]:h-9 [&_svg]:w-9 [&_span]:text-lg" />
              <p className="mt-4 text-sm leading-6 text-text-muted">
                {isId ? "Platform pembelajaran bahasa dan budaya untuk membantu generasi muda berkomunikasi lintas budaya dengan lebih percaya diri." : "A language and culture learning platform helping young people communicate across cultures with confidence."}
              </p>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4 sm:gap-x-10">
              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Jelajah" : "Explore"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/#cultures" className="transition-colors hover:text-primary">{isId ? "Budaya" : "Cultures"}</Link></li>
                  <li><Link href="/#how-it-works" className="transition-colors hover:text-primary">{isId ? "Cara Kerja" : "How It Works"}</Link></li>
                  <li><Link href="/scenarios/1" className="transition-colors hover:text-primary">{isId ? "Demo Culture Mission" : "Culture Mission Demo"}</Link></li>
                  {featuredJourney && (
                    <li><Link href={`/journeys/${featuredJourney.slug}`} className="transition-colors hover:text-primary">{isId ? "Perjalanan Pilihan" : "Featured Journey"}</Link></li>
                  )}
                </ul>
              </div>

              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Belajar" : "Learn"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/explore/japan" className="transition-colors hover:text-primary">Japan</Link></li>
                  <li><Link href="/explore/south-korea" className="transition-colors hover:text-primary">South Korea</Link></li>
                  <li><Link href="/explore/indonesia" className="transition-colors hover:text-primary">Indonesia</Link></li>
                  <li><Link href="/explore/united-kingdom" className="transition-colors hover:text-primary">United Kingdom</Link></li>
                </ul>
              </div>

              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Akun" : "Account"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/login" className="transition-colors hover:text-primary">{isId ? "Masuk" : "Login"}</Link></li>
                  <li><Link href="/register" className="transition-colors hover:text-primary">{isId ? "Mulai" : "Get Started"}</Link></li>
                  <li><Link href="/dashboard" className="transition-colors hover:text-primary">Dashboard</Link></li>
                  <li><Link href="/passport" className="transition-colors hover:text-primary">{isId ? "Jejak Budaya" : "Cultural Passport"}</Link></li>
                </ul>
              </div>

              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Tentang" : "About"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/#impact" className="transition-colors hover:text-primary">{isId ? "Misi Kami" : "Our Mission"}</Link></li>
                  <li><Link href="/#how-it-works" className="transition-colors hover:text-primary">{isId ? "Fitur" : "Features"}</Link></li>
                  <li><Link href="/privacy" className="transition-colors hover:text-primary">{isId ? "Privasi" : "Privacy"}</Link></li>
                  <li><Link href="/terms" className="transition-colors hover:text-primary">{isId ? "Ketentuan" : "Terms"}</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-col justify-between gap-3 border-t border-border pt-5 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-text-subtle sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} CultureBridge · {isId ? "Seluruh hak dilindungi." : "All rights reserved."}</span>
            <div className="flex items-center gap-5">
              <Link href="/privacy" className="transition-colors hover:text-primary">{isId ? "Privasi" : "Privacy"}</Link>
              <Link href="/terms" className="transition-colors hover:text-primary">{isId ? "Ketentuan" : "Terms"}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
