import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { contentApi } from "@/services/content";
import type { Country, Journey } from "@/types";

export const dynamic = "force-dynamic";

const steps = [
  { number: "01", title: "Pilih budaya", body: "Mulai dari negara dan situasi yang ingin kamu pahami." },
  { number: "02", title: "Pelajari konteks", body: "Kenali ekspresi, tingkat formalitas, dan alasan di baliknya." },
  { number: "03", title: "Masuk ke situasi", body: "Hadapi percakapan interaktif yang dekat dengan kehidupan nyata." },
  { number: "04", title: "Ambil keputusan", body: "Pilih responsmu dan lihat bagaimana alur cerita berkembang." },
  { number: "05", title: "Pahami dampaknya", body: "Dapatkan umpan balik yang menjelaskan nuansa setiap pilihan." },
  { number: "06", title: "Lihat perkembangan", body: "Simpan progres, kumpulkan XP, dan buka pencapaian budaya." },
];

const statItems = [
  { value: "1.240+", label: "Konteks dipelajari", body: "Ekspresi dan wawasan yang ditempatkan di dalam situasi nyata." },
  { value: "4", label: "Budaya tersedia", body: "Empat pintu awal untuk membangun pemahaman lintas budaya." },
  { value: "68", label: "Skor awareness", body: "Empat dimensi membantu melihat perkembanganmu secara utuh." },
];

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 2l1.5 5.5L19 9l-5.5 1.5L12 16l-1.5-5.5L5 9l5.5-1.5L12 2Z" />
      <path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" />
    </svg>
  );
}

function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mr-0">
      <div className="absolute -left-8 top-10 h-32 w-px bg-primary/30" aria-hidden="true" />
      <div className="border border-slate-200 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.10)] dark:border-slate-700 dark:bg-[#111827]">
        <div className="mb-7 flex items-center justify-between border-b border-border pb-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Situasi hari ini</span>
          <span className="text-[10px] text-muted">01 / 03</span>
        </div>

        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">H</div>
          <div>
            <p className="mb-1 text-[10px] font-medium text-muted">Haruto · teman sekelas</p>
            <p className="text-lg font-semibold tracking-tight text-foreground">はじめまして。</p>
            <p className="mt-1 text-xs text-muted">Hajimemashite — Senang bertemu denganmu.</p>
          </div>
        </div>

        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Apa responsmu?</p>
        <div className="space-y-2">
          <div className="flex items-center gap-3 border border-primary bg-primary/[0.04] px-3 py-3 text-xs text-foreground">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">A</span>
            Membungkuk ringan dan memperkenalkan diri dengan sopan.
          </div>
          <div className="flex items-center gap-3 border border-border px-3 py-3 text-xs text-muted">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-border text-[9px] font-bold">B</span>
            Tersenyum dan langsung menggunakan sapaan santai.
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <p className="max-w-[15rem] text-[10px] leading-relaxed text-muted">
            Pilihanmu dinilai lewat rasa hormat, komunikasi, adaptasi, dan pengetahuan budaya.
          </p>
          <Link href="/scenarios/1" className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            Coba demo <ArrowIcon className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function CountryItem({ country }: { country: Country }) {
  const description = country.introduction.length > 128
    ? `${country.introduction.slice(0, 128).trim()}…`
    : country.introduction;

  return (
    <Link
      href={`/explore/${country.slug}`}
      className="group border-t border-border pt-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="mb-5 flex items-center justify-between">
        <span className="text-2xl" aria-hidden="true">{country.flagEmoji}</span>
        <ArrowIcon className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{country.name}</h3>
      <p className="mt-2 min-h-14 text-xs leading-relaxed text-muted">{description}</p>
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {country.journeyCount ?? 0} perjalanan
      </p>
    </Link>
  );
}

function FeaturedJourney({ journey }: { journey: Journey | null }) {
  const title = journey?.title ?? "Meeting New People";
  const slug = journey?.slug ?? "meeting-new-people-japan";
  const description = journey?.description
    ?? "Pelajari sapaan, perkenalan diri, dan cara membaca tingkat formalitas saat bertemu seseorang di Jepang.";

  return (
    <section id="journey" className="border-t border-border py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Perjalanan pilihan</p>
        <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              Japan <span className="font-normal text-muted">→</span> {title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
          </div>
          <Link href={`/journeys/${slug}`} className="inline-flex items-center gap-2 text-xs font-semibold text-foreground hover:text-primary">
            Lihat perjalanan <ArrowIcon />
          </Link>
        </div>

        <div className="grid min-h-[25rem] border border-border bg-white dark:bg-[#101827] lg:grid-cols-[0.82fr_1.18fr]">
          <div className="flex flex-col justify-between border-b border-border p-6 sm:p-9 lg:border-b-0 lg:border-r">
            <div>
              <div className="mb-10 flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">🇯🇵</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">Beginner · 320 XP</span>
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Yang akan kamu pelajari</p>
              <ul className="mt-5 space-y-4">
                {["Sapaan dan perkenalan diri", "Formalitas dalam hubungan baru", "Bahasa tubuh dan gestur hormat", "Respons dalam skenario sekolah"].map((item, index) => (
                  <li key={item} className="flex items-start gap-4 text-sm text-foreground">
                    <span className="text-[10px] font-semibold text-muted">0{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={`/journeys/${slug}`} className="mt-10 inline-flex w-fit items-center gap-2 border-b border-foreground pb-1 text-xs font-semibold text-foreground">
              Mulai preview <ArrowIcon />
            </Link>
          </div>

          <div className="flex flex-col justify-center bg-slate-50 p-6 dark:bg-slate-900/50 sm:p-10">
            <div className="mx-auto w-full max-w-lg border border-border bg-white p-5 dark:bg-[#111827] sm:p-7">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">Situasi 01</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">Hari pertama di sekolah</p>
                </div>
                <span className="rounded-full border border-border px-3 py-1 text-[10px] text-muted">40% selesai</span>
              </div>
              <div className="mb-6 h-1 bg-slate-100 dark:bg-slate-800">
                <div className="h-full w-2/5 bg-primary" />
              </div>
              <p className="text-base leading-relaxed text-foreground">
                Seorang teman sekelas menghampirimu. Bagaimana kamu membuka percakapan tanpa terdengar terlalu santai?
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <div className="border border-primary bg-primary/[0.04] p-3 text-xs font-medium text-foreground">Gunakan sapaan formal</div>
                <div className="border border-border p-3 text-xs text-muted">Langsung panggil nama depan</div>
              </div>
              <div className="mt-6 flex items-start gap-3 border-t border-border pt-5">
                <span className="mt-0.5 text-primary"><SparkIcon /></span>
                <p className="text-xs leading-relaxed text-muted">
                  <strong className="text-foreground">Wawasan budaya:</strong> saat hubungan belum dekat, bentuk yang lebih formal umumnya menjadi pilihan yang aman.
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
  let countries: Country[] = [];
  let journeys: Journey[] = [];
  let loadError = false;

  try {
    [countries, journeys] = await Promise.all([
      contentApi.countries(true),
      contentApi.journeys(),
    ]);
  } catch {
    loadError = true;
  }

  const featuredJourney = journeys.find((journey) => journey.slug === "meeting-new-people-japan") ?? journeys[0] ?? null;

  return (
    <div className="bg-white text-foreground dark:bg-[#0c1220]">
      <section className="border-b border-border py-16 sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-20">
          <div>
            <p className="mb-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Belajar bahasa lewat konteks budaya
            </p>
            <h1 className="max-w-xl text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-[4.35rem]">
              Tahu bahasanya belum berarti tahu cara <span className="text-primary">berkomunikasinya.</span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-muted sm:text-base">
              CultureBridge mengajarkan bahasa di dalam situasi nyata—agar kamu memahami bukan hanya arti kata, tetapi juga kapan, mengapa, dan bagaimana menggunakannya.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/#cultures" className="inline-flex items-center gap-3 rounded-full bg-[#111827] px-6 py-3 text-xs font-semibold text-white hover:bg-primary dark:bg-white dark:text-[#111827]">
                Mulai menjelajah <ArrowIcon />
              </Link>
              <Link href="/scenarios/1" className="inline-flex items-center gap-2 text-xs font-semibold text-foreground hover:text-primary">
                Coba skenario gratis <ArrowIcon />
              </Link>
            </div>
            <p className="mt-6 text-[10px] text-muted">Gratis untuk mulai · Tidak perlu kartu kredit · Demo tanpa login</p>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section id="cultures" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Mulai dari sebuah tempat</p>
              <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">Budaya mana yang ingin kamu pahami?</h2>
            </div>
            <Link href="/#cultures" className="hidden items-center gap-2 text-xs font-semibold text-foreground hover:text-primary sm:inline-flex">
              Lihat semua budaya <ArrowIcon />
            </Link>
          </div>

          {loadError ? (
            <div role="alert" className="border-y border-border py-8 text-sm text-muted">
              Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini.
            </div>
          ) : countries.length === 0 ? (
            <div className="border-y border-border py-8 text-sm text-muted">Belum ada budaya yang dipublikasikan.</div>
          ) : (
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {countries.slice(0, 4).map((country) => <CountryItem key={country.id} country={country} />)}
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Cara kami mengajar</p>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
            Satu alur yang berulang di setiap situasi
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            Belajar bergerak dari konteks menuju keputusan, lalu kembali sebagai pemahaman yang bisa digunakan.
          </p>

          <ol className="mt-12 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
            {steps.map((step) => (
              <li key={step.number} className="border-t border-border pt-4">
                <span className="text-[10px] font-semibold text-primary">{step.number}</span>
                <h3 className="mt-5 text-sm font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-16 grid border-y border-border md:grid-cols-2">
            <div className="py-8 md:border-r md:pr-10">
              <div className="mb-5 flex h-8 w-8 items-center justify-center rounded-full border border-border text-primary"><SparkIcon /></div>
              <h3 className="text-lg font-semibold text-foreground">Bukan benar atau salah</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                Respons dinilai sebagai <em>great</em>, <em>good</em>, atau <em>could be better</em>—karena komunikasi budaya jarang sesederhana pilihan biner.
              </p>
            </div>
            <div className="border-t border-border py-8 md:border-t-0 md:pl-10">
              <div className="mb-5 flex h-8 w-8 items-center justify-center rounded-full border border-border text-primary"><SparkIcon /></div>
              <h3 className="text-lg font-semibold text-foreground">Konteks selalu menyertai</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                Setiap wawasan membahas pola umum, bukan stereotip. Individu, hubungan, dan situasi tetap menentukan cara terbaik untuk merespons.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FeaturedJourney journey={featuredJourney} />

      <section id="impact" className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Progres yang bermakna</p>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
            Kemajuan Anda terlihat, bukan hanya tersimpan
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            Jejak Budaya merangkum budaya yang dijelajahi, perjalanan yang selesai, XP, pencapaian, dan perkembangan awareness Anda.
          </p>

          <dl className="mt-12 grid gap-8 sm:grid-cols-3">
            {statItems.map((item) => (
              <div key={item.label} className="border-t border-border pt-5">
                <dd className="text-3xl font-semibold tracking-[-0.04em] text-foreground">{item.value}</dd>
                <dt className="mt-3 text-xs font-semibold text-foreground">{item.label}</dt>
                <p className="mt-2 text-xs leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="bg-black text-white">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.035em]">Mulai dengan satu situasi hari ini</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
                Pilih sebuah budaya, coba skenario interaktif, dan mulai memahami cara manusia terhubung di balik kata-kata.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/scenarios/1" className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-slate-200">Coba gratis</Link>
              <Link href="/register" className="rounded-full border border-slate-700 px-5 py-2.5 text-xs font-semibold text-white hover:border-slate-400">Buat akun gratis</Link>
            </div>
          </div>

          <div className="mt-12 grid gap-x-12 gap-y-10 border-t border-slate-800 pt-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1fr]">
            <div>
              <Logo className="[&_rect]:fill-white [&_path]:fill-black [&_span]:text-white" />
              <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">
                Platform pembelajaran bahasa dan budaya untuk membantu generasi muda berkomunikasi lintas budaya dengan lebih percaya diri.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Fitur</h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-400">
                <li><Link href="/#cultures" className="transition-colors hover:text-white">Jelajah Budaya</Link></li>
                <li><Link href="/#journey" className="transition-colors hover:text-white">Perjalanan Belajar</Link></li>
                <li><Link href="/scenarios/1" className="transition-colors hover:text-white">Skenario Interaktif</Link></li>
                <li><Link href="/cultural-progress" className="transition-colors hover:text-white">Jejak Budaya</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Tentang</h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-400">
                <li><Link href="/#how-it-works" className="transition-colors hover:text-white">Cara Kerja</Link></li>
                <li><Link href="/#impact" className="transition-colors hover:text-white">Dampak</Link></li>
                <li><Link href="/journeys/meeting-new-people-japan" className="transition-colors hover:text-white">Perjalanan Pilihan</Link></li>
                <li><Link href="/privacy" className="transition-colors hover:text-white">Privasi</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Kontak</h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-400">
                <li><a href="mailto:hello@culturebridge.id" className="transition-colors hover:text-white">Hubungi Kami</a></li>
                <li><a href="mailto:hello@culturebridge.id" className="break-all transition-colors hover:text-white">hello@culturebridge.id</a></li>
                <li>Jakarta, Indonesia</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 border-t border-slate-800 pt-6 text-[10px] text-slate-500 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} CultureBridge. Seluruh hak dilindungi.</span>
            <div className="flex items-center gap-5">
              <Link href="/privacy" className="transition-colors hover:text-white">Privasi</Link>
              <Link href="/terms" className="transition-colors hover:text-white">Ketentuan</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
