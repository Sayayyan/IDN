import Link from "next/link";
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
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 2l1.5 5.5L19 9l-5.5 1.5L12 16l-1.5-5.5L5 9l5.5-1.5L12 2Z" />
      <path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" />
    </svg>
  );
}

function HeroPreview({ isId }: { isId: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mr-0">
      <div className="absolute -left-8 top-10 h-32 w-px bg-primary/30" aria-hidden="true" />
      <div className="border border-slate-200 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.10)] dark:border-slate-700 dark:bg-[#111827]">
        <div className="mb-7 flex items-center justify-between border-b border-border pb-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{isId ? "Contoh situasi" : "Example situation"}</span>
        </div>

        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">H</div>
          <div>
            <p className="mb-1 text-[10px] font-medium text-muted">Haruto · {isId ? "teman sekelas" : "classmate"}</p>
            <p className="text-lg font-semibold tracking-tight text-foreground">はじめまして。</p>
            <p className="mt-1 text-xs text-muted">Hajimemashite: {isId ? "Senang bertemu denganmu." : "Nice to meet you."}</p>
          </div>
        </div>

        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{isId ? "Apa responsmu?" : "How would you respond?"}</p>
        <div className="space-y-2">
          <div className="flex items-center gap-3 border border-primary bg-primary/[0.04] px-3 py-3 text-xs text-foreground">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">A</span>
            {isId ? "Membungkuk ringan dan memperkenalkan diri dengan sopan." : "Bow slightly and introduce yourself politely."}
          </div>
          <div className="flex items-center gap-3 border border-border px-3 py-3 text-xs text-muted">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-border text-[9px] font-bold">B</span>
            {isId ? "Tersenyum dan langsung menggunakan sapaan santai." : "Smile and immediately use a casual greeting."}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <p className="max-w-[15rem] text-[10px] leading-relaxed text-muted">
            {isId ? "Pilihanmu dinilai lewat rasa hormat, komunikasi, adaptasi, dan pengetahuan budaya." : "Your choice is reviewed through respect, communication, adaptability, and cultural knowledge."}
          </p>
          <Link href="/scenarios/1" className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            {isId ? "Coba demo" : "Try demo"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function CountryItem({ country, isId }: { country: Country; isId: boolean }) {
  const locale = isId ? "id" : "en";
  const intro = tx(country.introduction ?? "", locale);
  const description = intro;

  return (
    <Link
      href={`/explore/${country.slug}`}
      className="group block h-full border-t border-border pt-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="mb-5 flex items-center justify-between">
        <span className="text-2xl" aria-hidden="true">{country.flagEmoji}</span>
      </div>
      <h3 className="text-sm font-semibold text-foreground">{tx(country.name, isId ? "id" : "en")}</h3>
      <p className="mt-2 min-h-14 text-xs leading-relaxed text-muted">{description}</p>
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {country.journeyCount ?? 0} {isId ? "perjalanan" : "journeys"}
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
        <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              {journey.country && <>{tx(journey.country.name, locale)} · </>}{title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
          </div>
          <Link href={`/journeys/${slug}`} className="inline-flex items-center gap-2 text-xs font-semibold text-foreground hover:text-primary">
            {isId ? "Lihat perjalanan" : "View journey"}
          </Link>
        </div>

        <div className="grid min-h-[25rem] border border-border bg-white dark:bg-[#101827] lg:grid-cols-[0.82fr_1.18fr]">
          <div className="flex flex-col justify-between border-b border-border p-6 sm:p-9 lg:border-b-0 lg:border-r">
            <div>
              <div className="mb-10 flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">{journey.country?.flagEmoji}</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">{isId ? "Contoh topik belajar" : "Example learning topics"}</span>
              </div>
              <ul className="mt-5 space-y-4">
                {(isId
                  ? ["Sapaan dan perkenalan diri", "Formalitas dalam hubungan baru", "Bahasa tubuh dan gestur hormat", "Respons dalam skenario sekolah"]
                  : ["Greetings and self-introductions", "Formality in new relationships", "Body language and respectful gestures", "Responses in a school scenario"]
                ).map((item, index) => (
                  <li key={item} className="flex items-start gap-4 text-sm text-foreground">
                    <span className="text-[10px] font-semibold text-muted">0{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={`/journeys/${slug}`} className="mt-10 inline-flex w-fit items-center gap-2 border-b border-foreground pb-1 text-xs font-semibold text-foreground">
              {isId ? "Mulai preview" : "Start preview"}
            </Link>
          </div>

          <div className="flex flex-col justify-center bg-slate-50 p-6 dark:bg-slate-900/50 sm:p-10">
            <div className="mx-auto w-full max-w-lg border border-border bg-white p-5 dark:bg-[#111827] sm:p-7">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">{isId ? "Contoh situasi" : "Example situation"}</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{isId ? "Hari pertama di sekolah" : "First day at school"}</p>
                </div>
              </div>
              <p className="text-base leading-relaxed text-foreground">
                {isId ? "Seorang teman sekelas menghampirimu. Bagaimana kamu membuka percakapan tanpa terdengar terlalu santai?" : "A classmate approaches you. How do you open the conversation without sounding too casual?"}
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <div className="border border-primary bg-primary/[0.04] p-3 text-xs font-medium text-foreground">{isId ? "Gunakan sapaan formal" : "Use a formal greeting"}</div>
                <div className="border border-border p-3 text-xs text-muted">{isId ? "Langsung panggil nama depan" : "Immediately use their first name"}</div>
              </div>
              <div className="mt-6 flex items-start gap-3 border-t border-border pt-5">
                <span className="mt-0.5 text-primary"><SparkIcon /></span>
                <p className="text-xs leading-relaxed text-muted">
                  <strong className="text-foreground">{isId ? "Wawasan budaya:" : "Cultural insight:"}</strong> {isId ? "saat hubungan belum dekat, bentuk yang lebih formal umumnya menjadi pilihan yang aman." : "when a relationship is not yet close, a more formal form is generally the safer choice."}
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
    <div className="bg-white text-foreground dark:bg-[#0c1220]">
      <section className="border-b border-border py-10 sm:py-14 lg:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-20">
          <div>
            <h1 className="max-w-xl text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-[4.35rem]">
              {isId ? "Tahu bahasanya belum berarti tahu cara " : "Knowing the language does not mean knowing how to "}<span className="text-primary">{isId ? "berkomunikasinya." : "communicate."}</span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-muted sm:text-base">
              {isId ? "CultureBridge mengajarkan bahasa di dalam situasi nyata, agar kamu memahami bukan hanya arti kata, tetapi juga kapan, mengapa, dan bagaimana menggunakannya." : "CultureBridge teaches language through real situations, so you understand not only what words mean, but when, why, and how to use them."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/#cultures" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
                {isId ? "Mulai menjelajah" : "Start exploring"}
              </Link>
              <Link href="/scenarios/1" className="inline-flex items-center gap-2 text-xs font-semibold text-foreground hover:text-primary">
                {isId ? "Coba skenario gratis" : "Try a free scenario"}
              </Link>
            </div>
            <p className="mt-6 text-[10px] text-muted">{isId ? "Gratis untuk mulai · Tidak perlu kartu kredit · Demo tanpa login" : "Free to start · No credit card required · Demo without login"}</p>
          </div>
          <HeroPreview isId={isId} />
        </div>
      </section>

      <section id="cultures" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">{isId ? "Budaya mana yang ingin kamu pahami?" : "Which culture do you want to understand?"}</h2>
            </div>
            <Link href="/#cultures" className="hidden items-center gap-2 text-xs font-semibold text-foreground hover:text-primary sm:inline-flex">
              {isId ? "Lihat semua budaya" : "View all cultures"}
            </Link>
            </div>
          </Reveal>

          {loadError ? (
            <div role="alert" className="border-y border-border py-8 text-sm text-muted">
              {isId ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini." : "Cultures could not be loaded. Make sure the backend service is running, then refresh this page."}
            </div>
          ) : countries.length === 0 ? (
            <div className="border-y border-border py-8 text-sm text-muted">{isId ? "Belum ada budaya yang dipublikasikan." : "No cultures have been published yet."}</div>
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

      <section id="how-it-works" className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              {isId ? "Satu alur yang berulang di setiap situasi" : "One learning loop in every situation"}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
              {isId ? "Belajar bergerak dari konteks menuju keputusan, lalu kembali sebagai pemahaman yang bisa digunakan." : "Learning moves from context to decisions, then returns as understanding you can use."}
            </p>
          </Reveal>

          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, i) => (
              <Reveal as="li" key={step.number} delay={(i % 3) * 80} className="flex flex-col rounded-xl border border-border bg-surface p-5 shadow-sm">
                <span className="text-[10px] font-semibold text-primary">{step.number}</span>
                <h3 className="mt-3 text-sm font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{step.body}</p>
              </Reveal>
            ))}
          </ol>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Reveal delay={0} className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex h-8 w-8 items-center justify-center rounded-full border border-border text-primary"><SparkIcon /></div>
              <h3 className="text-lg font-semibold text-foreground">{isId ? "Bukan benar atau salah" : "Not simply right or wrong"}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                {isId ? <>Respons dinilai sebagai <em>great</em>, <em>good</em>, atau <em>could be better</em>, karena komunikasi budaya jarang sesederhana pilihan biner.</> : <>Responses are described as <em>great</em>, <em>good</em>, or <em>could be better</em>, because cultural communication is rarely binary.</>}
              </p>
            </Reveal>
            <Reveal delay={120} className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex h-8 w-8 items-center justify-center rounded-full border border-border text-primary"><SparkIcon /></div>
              <h3 className="text-lg font-semibold text-foreground">{isId ? "Konteks selalu menyertai" : "Context always matters"}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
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
            <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              {isId ? "Jelajahi katalog, belajar dari setiap pilihan" : "Explore the catalog, learn from every choice"}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
              {isId ? "Jumlah di bawah berasal dari katalog yang dipublikasikan, bukan statistik aktivitas pengguna. Pelajari konteks dan tinjau umpan balik dari pilihanmu." : "The counts below come from the published catalog, not user activity statistics. Learn the context and review feedback on your choices."}
            </p>
          </Reveal>

          <Reveal delay={100}>
            <dl className="mt-12 grid gap-8 sm:grid-cols-3">
              {statItems.map((item) => (
                <div key={item.label} className="border-t border-border pt-5">
                  <dd className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
                    {item.value}
                  </dd>
                  <dt className="mt-3 text-xs font-semibold text-foreground">{item.label}</dt>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{item.body}</p>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="start-today-title" className="border-t border-border bg-surface py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 id="start-today-title" className="text-2xl font-semibold tracking-[-0.035em] text-fg sm:text-3xl">{isId ? "Mulai dengan satu situasi hari ini" : "Start with one situation today"}</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
                {isId ? "Pilih sebuah budaya, coba skenario interaktif, dan mulai memahami cara manusia terhubung di balik kata-kata." : "Choose a culture, try an interactive scenario, and begin understanding how people connect beyond words."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/scenarios/1" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg">{isId ? "Coba gratis" : "Try for free"}</Link>
              <Link href="/register" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-fg transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg">{isId ? "Buat akun gratis" : "Create free account"}</Link>
            </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-border bg-surface text-fg">
        <div className="mx-auto max-w-6xl px-5 pb-8 pt-8 sm:px-8 sm:pb-10">
          <div className="pt-8">
          {/* <div className="border-t border-border pt-8"> */}
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-sm">
                <Logo className="gap-2.5 [&_svg]:h-9 [&_svg]:w-9 [&_span]:text-lg sm:[&_svg]:h-10 sm:[&_svg]:w-10 sm:[&_span]:text-xl" />
                <p className="mt-4 text-sm leading-6 text-text-muted">
                  {isId ? "Platform pembelajaran bahasa dan budaya untuk membantu generasi muda berkomunikasi lintas budaya dengan lebih percaya diri." : "A language and culture learning platform helping young people communicate across cultures with confidence."}
                </p>
              </div>

              <div className="grid flex-1 grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4 sm:gap-x-10">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-fg">{isId ? "Jelajah" : "Explore"}</h3>
                  <ul className="mt-3 space-y-2 text-[13px] text-text-muted">
                    <li><Link href="/#cultures" className="transition-colors hover:text-primary">{isId ? "Budaya" : "Cultures"}</Link></li>
                    <li><Link href="/#how-it-works" className="transition-colors hover:text-primary">{isId ? "Cara Kerja" : "How It Works"}</Link></li>
                    <li><Link href="/scenarios/1" className="transition-colors hover:text-primary">{isId ? "Demo Culture Mission" : "Culture Mission Demo"}</Link></li>
                    {featuredJourney && (
                      <li><Link href={`/journeys/${featuredJourney.slug}`} className="transition-colors hover:text-primary">{isId ? "Perjalanan Pilihan" : "Featured Journey"}</Link></li>
                    )}
                  </ul>
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-fg">{isId ? "Belajar" : "Learn"}</h3>
                  <ul className="mt-3 space-y-2 text-[13px] text-text-muted">
                    <li><Link href="/explore/japan" className="transition-colors hover:text-primary">Japan</Link></li>
                    <li><Link href="/explore/south-korea" className="transition-colors hover:text-primary">South Korea</Link></li>
                    <li><Link href="/explore/indonesia" className="transition-colors hover:text-primary">Indonesia</Link></li>
                    <li><Link href="/explore/united-kingdom" className="transition-colors hover:text-primary">United Kingdom</Link></li>
                  </ul>
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-fg">{isId ? "Akun" : "Account"}</h3>
                  <ul className="mt-3 space-y-2 text-[13px] text-text-muted">
                    <li><Link href="/login" className="transition-colors hover:text-primary">{isId ? "Masuk" : "Login"}</Link></li>
                    <li><Link href="/register" className="transition-colors hover:text-primary">{isId ? "Mulai" : "Get Started"}</Link></li>
                    <li><Link href="/dashboard" className="transition-colors hover:text-primary">Dashboard</Link></li>
                    <li><Link href="/passport" className="transition-colors hover:text-primary">{isId ? "Jejak Budaya" : "Cultural Passport"}</Link></li>
                  </ul>
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-fg">{isId ? "Tentang" : "About"}</h3>
                  <ul className="mt-3 space-y-2 text-[13px] text-text-muted">
                    <li><Link href="/#impact" className="transition-colors hover:text-primary">{isId ? "Misi Kami" : "Our Mission"}</Link></li>
                    <li><Link href="/#how-it-works" className="transition-colors hover:text-primary">{isId ? "Fitur" : "Features"}</Link></li>
                    <li><Link href="/privacy" className="transition-colors hover:text-primary">{isId ? "Privasi" : "Privacy"}</Link></li>
                    <li><Link href="/terms" className="transition-colors hover:text-primary">{isId ? "Ketentuan" : "Terms"}</Link></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-border pt-5 text-[10px] text-text-subtle sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} CultureBridge. {isId ? "Seluruh hak dilindungi." : "All rights reserved."}</span>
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
