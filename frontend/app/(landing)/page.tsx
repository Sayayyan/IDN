import Link from "next/link";
import { Flag } from "@/components/ui/flag";
import { Logo } from "@/components/layout/logo";
import { Reveal } from "@/components/reveal";
import { tx } from "@/lib/content-id";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { getCurrentUser } from "@/services/server";
import { GreetingSwitcher } from "@/features/landing/greeting-switcher";
import { JourneyRoad } from "@/features/landing/journey-road";
import type { Country } from "@/types";

export const dynamic = "force-dynamic";

const primaryCta =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-ink shadow-[var(--shadow-sm)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";
const secondaryCta =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-strong bg-surface px-7 text-sm font-semibold text-fg transition-colors hover:border-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

const features = {
  id: [
    { title: "Misi Budaya", body: "Misi dalam kategori Teknologi, Bahasa, dan Kepemimpinan. Cari, saring, kerjakan, lalu dapatkan stempel.", tag: "Pilih misi" },
    { title: "Paspor Budaya", body: "Setiap budaya dan misi yang tuntas tercatat sebagai stempel, XP, dan pencapaian.", tag: "Dapat stempel" },
    { title: "Papan Tim", body: "Gabung tim lintas sekolah dan naikkan peringkat tim lewat XP yang kalian kumpulkan bersama.", tag: "Lihat progres" },
    { title: "Dua bahasa", body: "Ganti antarmuka ke Bahasa Indonesia atau Inggris kapan saja, plus kartu ungkapan harian.", tag: "Tanpa batas bahasa" },
  ],
  en: [
    { title: "Culture Missions", body: "Missions in Technology, Language, and Leadership. Search, filter, complete, and earn stamps.", tag: "Pick a mission" },
    { title: "Culture Passport", body: "Every finished culture and mission is recorded as stamps, XP, and achievements.", tag: "Earn stamps" },
    { title: "Team Board", body: "Join a cross-school team and climb the ranking with the XP you earn together.", tag: "See progress" },
    { title: "Two languages", body: "Switch the interface between Indonesian and English anytime, plus an expression of the day.", tag: "No language barrier" },
  ],
};

const stamps = {
  id: [
    { label: "Indonesia", sub: "Stempel 01", cls: "left-[3%] top-[14%] -rotate-12" },
    { label: "Jepang", sub: "Stempel 02", cls: "left-[9%] top-[58%] rotate-6" },
    { label: "Korea Selatan", sub: "Stempel 03", cls: "right-[4%] top-[16%] rotate-12" },
    { label: "Britania Raya", sub: "Stempel 04", cls: "right-[9%] top-[60%] -rotate-6" },
  ],
  en: [
    { label: "Indonesia", sub: "Stamp 01", cls: "left-[3%] top-[14%] -rotate-12" },
    { label: "Japan", sub: "Stamp 02", cls: "left-[9%] top-[58%] rotate-6" },
    { label: "South Korea", sub: "Stamp 03", cls: "right-[4%] top-[16%] rotate-12" },
    { label: "United Kingdom", sub: "Stamp 04", cls: "right-[9%] top-[60%] -rotate-6" },
  ],
};

/** Passport stamps and small chips that fill the hero's side margins on wide screens. */
function HeroDecor({ isId }: { isId: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden xl:block">
      {stamps[isId ? "id" : "en"].map((s, i) => (
        <div
          key={s.label}
          className={`absolute ${s.cls} flex h-32 w-32 animate-[float-soft_7s_ease-in-out_infinite] flex-col items-center justify-center rounded-full border-[3px] border-dashed border-primary/60 text-center text-primary`}
          style={{ animationDelay: `${i * 0.9}s` }}
        >
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] opacity-80">{s.sub}</span>
          <span className="mt-1 px-2 font-heading text-base font-semibold leading-tight">{s.label}</span>
          <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.18em] opacity-80">CultureBridge</span>
        </div>
      ))}
      <span className="absolute left-[16%] top-[40%] animate-[float-soft_6s_ease-in-out_infinite] rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-fg shadow-[var(--shadow-sm)]">+150 XP</span>
      <span className="absolute right-[15%] top-[42%] animate-[float-soft_8s_ease-in-out_infinite] rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-fg shadow-[var(--shadow-sm)]" style={{ animationDelay: "1.2s" }}>
        {isId ? "Misi selesai ✓" : "Mission complete ✓"}
      </span>
    </div>
  );
}

const about = {
  id: {
    kicker: "Tentang YEN",
    title: "Dibuat untuk Young Explorers Network",
    lead: "Young Explorers Network (YEN) adalah komunitas pelajar SMA, SMK, dan MA dari berbagai kota dan negara yang ingin belajar bahasa baru, berkolaborasi dengan teman beda sekolah, dan ikut menyelesaikan masalah di lingkungannya. CultureBridge adalah paspor digital mereka.",
    problems: [
      ["Bingung mulai dari mana", "Kegiatan tersebar di grup chat dan formulir. Jejak Budaya memberi satu jalur yang jelas."],
      ["Terhalang bahasa dan budaya", "Anggota lintas negara ragu berinteraksi. Materi dua bahasa dan simulasi melatih cara yang tepat."],
      ["Kontribusi tidak terlihat", "Aksi kecil tidak tercatat. XP, stempel, dan Papan Tim membuat setiap usaha terlihat."],
    ],
  },
  en: {
    kicker: "About YEN",
    title: "Built for the Young Explorers Network",
    lead: "Young Explorers Network (YEN) is a community of high school students from many cities and countries who want to learn new languages, collaborate across schools, and help solve problems around them. CultureBridge is their digital passport.",
    problems: [
      ["Not sure where to start", "Activities were scattered across chats and forms. The Culture Trail gives one clear path."],
      ["Language and culture barriers", "Members across countries hesitated to interact. Bilingual materials and simulations train the right approach."],
      ["Contributions went unseen", "Small actions were not recorded. XP, stamps, and the Team Board make every effort visible."],
    ],
  },
};


function AboutSection({ isId }: { isId: boolean }) {
  const t = about[isId ? "id" : "en"];
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-16 border-t border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="kicker text-primary">{t.kicker}</p>
          <h2 id="about-title" className="display-lg mt-3 text-3xl text-fg sm:text-4xl">{t.title}</h2>
          <p className="mt-5 text-base leading-7 text-text-muted">{t.lead}</p>
        </Reveal>
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {t.problems.map(([title, body], i) => (
            <Reveal as="li" key={title} delay={i * 90} className="rounded-2xl border border-border bg-surface p-6">
              <span className="num text-sm font-semibold text-primary">0{i + 1}</span>
              <h3 className="mt-2 font-heading text-xl font-semibold text-fg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function CountryItem({ country, isId }: { country: Country; isId: boolean }) {
  const locale = isId ? "id" : "en";
  const description = tx(country.introduction ?? "", locale) || "";

  return (
    <Link
      href={`/explore/${country.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-fg hover:shadow-[var(--shadow-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="flex items-center justify-between">
        <Flag slug={country.slug} emoji={country.flagEmoji} size={40} />
        <span className="text-xs font-semibold text-text-subtle transition-colors group-hover:text-primary" aria-hidden="true">→</span>
      </div>
      <h3 className="mt-4 font-heading text-2xl font-semibold leading-tight text-fg">{tx(country.name, locale)}</h3>
      <p className="mt-2 line-clamp-4 flex-1 text-[0.8125rem] leading-[1.65] text-text-muted">{description}</p>
      <p className="mt-4 text-xs font-semibold text-text-subtle">
        {country.journeyCount ?? 0} {isId ? "perjalanan" : "journeys"}
      </p>
    </Link>
  );
}

export default async function LandingPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const user = await getCurrentUser().catch(() => null);
  const dashboardHref = user ? (user.role === "admin" ? "/admin" : "/dashboard") : null;
  let countries: Country[] = [];
  let loadError = false;

  try {
    countries = await contentApi.countries();
  } catch {
    loadError = true;
  }

  return (
    <div className="overflow-x-clip text-fg">
      {/* Hero: centred statement + a small interactive greeting toy. */}
      <section className="relative overflow-hidden px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_10%,transparent),transparent)]" />
        <HeroDecor isId={isId} />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-text-muted">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            {isId ? "Learn the Language. Understand the Culture. Connect with the World." : "Learn the Language. Understand the Culture. Connect with the World."}
          </p>
          <h1 className="display-xl mx-auto mt-6 max-w-3xl text-[2.5rem] text-fg sm:text-[3.6rem] lg:text-[4.2rem]">
            {isId ? "Tahu bahasanya belum berarti tahu cara " : "Knowing the language does not mean knowing how to "}
            <span className="italic text-primary">{isId ? "berkomunikasi." : "communicate."}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-text-muted">
            {isId
              ? "CultureBridge mengajarkan bahasa di dalam situasi nyata: kapan, mengapa, dan bagaimana sebuah ungkapan dipakai di Indonesia, Jepang, Korea Selatan, dan Britania Raya."
              : "CultureBridge teaches language inside real situations: when, why, and how an expression is used in Indonesia, Japan, South Korea, and the United Kingdom."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href={dashboardHref ?? "/register"} className={primaryCta}>
              {dashboardHref ? "Dashboard" : isId ? "Mulai gratis" : "Start for free"}
            </Link>
            <Link href="/scenarios/1" className={secondaryCta}>{isId ? "Coba simulasi tanpa login" : "Try a scenario without login"}</Link>
          </div>
        </div>
        <div className="relative mt-14">
          <GreetingSwitcher locale={locale} />
        </div>
      </section>

      {/* Jejak Budaya: what it is, then the scroll-driven ride. */}
      <section id="jejak-budaya" aria-labelledby="jejak-title" className="scroll-mt-16 border-t border-border pt-20">
        <Reveal className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <p className="kicker text-primary">{isId ? "Jejak Budaya" : "Culture Trail"}</p>
          <h2 id="jejak-title" className="display-lg mt-3 text-3xl text-fg sm:text-[2.75rem]">
            {isId ? "Apa itu Jejak Budaya?" : "What is the Culture Trail?"}
          </h2>
          <p className="mt-5 text-base leading-7 text-text-muted">
            {isId
              ? "Jejak Budaya adalah jalur belajar empat tahap untuk setiap negara. Kamu memilih satu budaya aktif, menyelesaikan tahapnya satu per satu, lalu mendapat stempel di Paspor Budaya. Tahap berikutnya baru terbuka setelah tahap sebelumnya selesai, jadi kamu selalu tahu harus mulai dari mana."
              : "The Culture Trail is a four-stage learning path for every country. You pick one active culture, finish its stages one by one, then earn a stamp in your Culture Passport. Each stage opens only after the previous one, so you always know where to start."}
          </p>
          <dl className="mx-auto mt-8 grid max-w-xl grid-cols-3 gap-3 text-center">
            {[
              [isId ? "4 tahap" : "4 stages", isId ? "per budaya" : "per culture"],
              [isId ? "1 budaya" : "1 culture", isId ? "aktif sekaligus" : "active at a time"],
              [isId ? "1 stempel" : "1 stamp", isId ? "saat tuntas" : "when complete"],
            ].map(([value, label]) => (
              <div key={value} className="rounded-xl border border-border bg-surface px-2 py-3">
                <dt className="font-heading text-lg font-semibold text-fg">{value}</dt>
                <dd className="text-xs text-text-muted">{label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm font-semibold text-text-subtle">
            {isId ? "Gulir ke bawah dan ikuti kendaraannya di sepanjang jalan ↓" : "Scroll down and follow the vehicle along the road ↓"}
          </p>
        </Reveal>
        <div className="mt-6">
          <JourneyRoad locale={locale} />
        </div>
      </section>

      {/* Cultures */}
      <section id="cultures" className="scroll-mt-16 border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="text-center">
            <p className="kicker">{isId ? "Katalog budaya" : "Culture catalogue"}</p>
            <h2 className="display-lg mt-3 text-3xl text-fg sm:text-4xl">
              {isId ? "Budaya mana yang ingin kamu pahami?" : "Which culture do you want to understand?"}
            </h2>
          </Reveal>
          {loadError ? (
            <div role="alert" className="mt-10 rounded-xl border border-border p-8 text-center text-sm text-text-muted">
              {isId ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini." : "Cultures could not be loaded. Make sure the backend service is running, then refresh this page."}
            </div>
          ) : countries.length === 0 ? (
            <div className="mt-10 text-center text-sm text-text-muted">{isId ? "Belum ada budaya yang dipublikasikan." : "No cultures have been published yet."}</div>
          ) : (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {countries.slice(0, 4).map((country, i) => (
                <Reveal key={country.id} delay={(i % 4) * 70} className="h-full">
                  <CountryItem country={country} isId={isId} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features as a numbered route, read top to bottom. */}
      <section id="features" className="scroll-mt-16 border-t border-border bg-bg-deep py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="text-center">
            <p className="kicker">{isId ? "Fitur" : "Features"}</p>
            <h2 className="display-lg mt-3 text-3xl text-fg sm:text-4xl">
              {isId ? "Semua yang kamu butuhkan dalam satu paspor" : "Everything you need in one passport"}
            </h2>
          </Reveal>
          <ol className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:before:absolute lg:before:left-[12%] lg:before:right-[12%] lg:before:top-[1.65rem] lg:before:h-px lg:before:bg-border-strong">
            {features[locale].map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 80} className="relative flex flex-col">
                <span className="num relative z-10 flex h-[3.3rem] w-[3.3rem] items-center justify-center self-start rounded-full border-2 border-fg bg-bg text-sm font-semibold text-fg lg:self-center">
                  0{i + 1}
                </span>
                <div className="mt-4 flex-1 rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-md)] sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{f.tag}</p>
                  <h3 className="mt-1 font-heading text-xl font-semibold text-fg">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <AboutSection isId={isId} />

      {/* Closing CTA */}
      <section aria-labelledby="start-today-title" className="border-t border-border px-5 py-20 text-center sm:px-8 sm:py-24">
        <Reveal className="mx-auto max-w-2xl">
          <h2 id="start-today-title" className="display-lg text-3xl text-fg sm:text-[2.75rem]">
            {isId ? "Siap memulai jejak pertamamu?" : "Ready to start your first trail?"}
          </h2>
          <p className="mt-4 text-base leading-7 text-text-muted">
            {isId
              ? "Buat akun gratis, pilih satu budaya, dan kumpulkan stempel pertamamu di Paspor Budaya."
              : "Create a free account, pick one culture, and collect your first stamp in the Culture Passport."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={dashboardHref ?? "/register"} className={primaryCta}>
              {dashboardHref ? "Dashboard" : isId ? "Buat akun gratis" : "Create free account"}
            </Link>
            <Link href="/scenarios/1" className={secondaryCta}>{isId ? "Coba simulasi dulu" : "Try a scenario first"}</Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border bg-bg-deep text-fg">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8">
          <div className="flex flex-col gap-9 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-sm">
              <Logo className="gap-2.5 [&_img]:h-10 [&_span]:text-lg" />
              <p className="mt-4 text-sm leading-6 text-text-muted">
                {isId ? "Platform pembelajaran bahasa dan budaya untuk membantu generasi muda berkomunikasi lintas budaya dengan lebih percaya diri." : "A language and culture learning platform helping young people communicate across cultures with confidence."}
              </p>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4 sm:gap-x-10">
              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Jelajah" : "Explore"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/#jejak-budaya" className="transition-colors hover:text-primary">{isId ? "Jejak Budaya" : "Culture Trail"}</Link></li>
                  <li><Link href="/#cultures" className="transition-colors hover:text-primary">{isId ? "Budaya" : "Cultures"}</Link></li>
                  <li><Link href="/#features" className="transition-colors hover:text-primary">{isId ? "Fitur" : "Features"}</Link></li>
                  <li><Link href="/scenarios/1" className="transition-colors hover:text-primary">{isId ? "Demo Simulasi" : "Scenario Demo"}</Link></li>
                </ul>
              </div>
              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Belajar" : "Learn"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/explore/indonesia" className="transition-colors hover:text-primary">Indonesia</Link></li>
                  <li><Link href="/explore/japan" className="transition-colors hover:text-primary">{isId ? "Jepang" : "Japan"}</Link></li>
                  <li><Link href="/explore/south-korea" className="transition-colors hover:text-primary">{isId ? "Korea Selatan" : "South Korea"}</Link></li>
                  <li><Link href="/explore/united-kingdom" className="transition-colors hover:text-primary">{isId ? "Britania Raya" : "United Kingdom"}</Link></li>
                </ul>
              </div>
              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Akun" : "Account"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  {dashboardHref ? (
                    <li><Link href={dashboardHref} className="transition-colors hover:text-primary">Dashboard</Link></li>
                  ) : (
                    <>
                      <li><Link href="/login" className="transition-colors hover:text-primary">{isId ? "Masuk" : "Login"}</Link></li>
                      <li><Link href="/register" className="transition-colors hover:text-primary">{isId ? "Daftar" : "Sign up"}</Link></li>
                    </>
                  )}
                </ul>
              </div>
              <div className="min-w-0">
                <h3 className="kicker mb-3">{isId ? "Tentang" : "About"}</h3>
                <ul className="space-y-2 text-[0.8125rem] text-text-muted">
                  <li><Link href="/#about" className="transition-colors hover:text-primary">{isId ? "Tentang YEN" : "About YEN"}</Link></li>
                  <li><Link href="/privacy" className="transition-colors hover:text-primary">{isId ? "Privasi" : "Privacy"}</Link></li>
                  <li><Link href="/terms" className="transition-colors hover:text-primary">{isId ? "Ketentuan" : "Terms"}</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-col justify-between gap-3 border-t border-border pt-5 text-xs text-text-subtle sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} CultureBridge · {isId ? "Tim Bismillah Akur" : "Team Bismillah Akur"}</span>
            <span>IDN International Festival 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
