import Link from "next/link";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Ketentuan Layanan" : "Terms of Service" };
}

const copy = {
  id: {
    title: "Ketentuan Layanan",
    updated: "Terakhir diperbarui: 21 Oktober 2026",
    intro:
      "Dengan menggunakan CultureBridge, kamu setuju untuk memakai layanan ini secara bertanggung jawab dan memahami bahwa konten budaya bersifat edukatif, bukan aturan mutlak untuk semua orang.",
    sections: [
      {
        title: "Layanan pembelajaran",
        body: [
          "CultureBridge menyediakan materi bahasa dan budaya, latihan, Simulasi Budaya, kuis, progres, XP, pencapaian, dan cap paspor.",
          "Konten budaya menjelaskan pola umum dan konteks. Individu, hubungan, daerah, dan situasi dapat berbeda. Jangan menganggap satu materi sebagai representasi seluruh masyarakat.",
          "Konten bukan nasihat profesional, hukum, medis, atau keamanan. Gunakan pertimbanganmu saat berkomunikasi di dunia nyata.",
        ],
      },
      {
        title: "Akun dan keamanan",
        body: [
          "Kamu bertanggung jawab menjaga kerahasiaan kata sandi dan perangkat yang dipakai untuk masuk.",
          "Jangan membagikan akun, mengakses akun orang lain, atau mencoba melewati kontrol akses dan pembatasan progres.",
          "Laporkan masalah keamanan atau penyalahgunaan kepada pengelola platform.",
        ],
      },
      {
        title: "Penggunaan yang dapat diterima",
        body: [
          "Gunakan layanan untuk belajar dan menjelajahi budaya. Jangan mengunggah atau menyebarkan konten yang melanggar hukum, menyerang kelompok tertentu, atau merugikan orang lain.",
          "Jangan mencoba mengganggu layanan, melakukan scraping yang membebani sistem, atau memalsukan progres, XP, dan pencapaian.",
        ],
      },
      {
        title: "XP, pencapaian, dan cap",
        body: [
          "XP, level, pencapaian, dan cap paspor adalah bagian dari pengalaman belajar. Semuanya tidak memiliki nilai uang dan tidak dapat ditukar.",
          "Progres dapat disesuaikan oleh pengelola jika terjadi kesalahan data, penyalahgunaan, atau perubahan konten.",
        ],
      },
      {
        title: "Konten dan ketersediaan",
        body: [
          "Materi, perjalanan, simulasi, dan kuis dapat diperbarui, ditambah, atau ditarik agar kualitas dan keakuratannya terjaga.",
          "Layanan dapat mengalami pemeliharaan atau gangguan. Kami berupaya menjaga ketersediaan, tetapi tidak menjamin layanan selalu bebas gangguan.",
        ],
      },
      {
        title: "Hak kekayaan intelektual",
        body: [
          "Merek, desain, teks, dan materi pembelajaran CultureBridge dilindungi. Kamu boleh memakai materi untuk belajar pribadi, bukan untuk menjual ulang atau mengklaim sebagai milikmu.",
          "Jika kamu mengirim masukan, kamu mengizinkan pengelola memakai masukan tersebut untuk memperbaiki layanan.",
        ],
      },
      {
        title: "Pembatasan tanggung jawab",
        body: [
          "Layanan disediakan sebagaimana adanya untuk tujuan edukasi. Sepanjang diizinkan hukum, pengelola tidak bertanggung jawab atas keputusan yang kamu ambil berdasarkan konten pembelajaran.",
          "Ketentuan ini dapat diperbarui. Versi terbaru akan ditampilkan di halaman ini.",
        ],
      },
    ],
    back: "Kembali ke beranda",
    privacy: "Baca Kebijakan Privasi",
  },
  en: {
    title: "Terms of Service",
    updated: "Last updated: 21 October 2026",
    intro:
      "By using CultureBridge, you agree to use the service responsibly and understand that cultural content is educational, not an absolute rule for everyone.",
    sections: [
      {
        title: "Learning service",
        body: [
          "CultureBridge provides language and culture materials, practice, Culture Simulations, quizzes, progress, XP, achievements, and passport stamps.",
          "Cultural content describes common patterns and context. Individuals, relationships, regions, and situations differ. Do not treat one material as a representation of an entire society.",
          "Content is not professional, legal, medical, or safety advice. Use your judgement when communicating in the real world.",
        ],
      },
      {
        title: "Accounts and security",
        body: [
          "You are responsible for keeping your password and the devices you use to sign in secure.",
          "Do not share accounts, access another person's account, or attempt to bypass access controls and progress gates.",
          "Report security issues or abuse to the platform administrator.",
        ],
      },
      {
        title: "Acceptable use",
        body: [
          "Use the service to learn and explore cultures. Do not upload or share content that is unlawful, attacks a group, or harms others.",
          "Do not disrupt the service, scrape in a way that burdens the system, or falsify progress, XP, and achievements.",
        ],
      },
      {
        title: "XP, achievements, and stamps",
        body: [
          "XP, levels, achievements, and passport stamps are part of the learning experience. They have no monetary value and cannot be exchanged.",
          "Administrators may adjust progress when data errors, abuse, or content changes require it.",
        ],
      },
      {
        title: "Content and availability",
        body: [
          "Materials, journeys, scenarios, and quizzes may be updated, added, or withdrawn to protect quality and accuracy.",
          "The service may require maintenance or experience outages. We aim to keep it available but do not guarantee uninterrupted service.",
        ],
      },
      {
        title: "Intellectual property",
        body: [
          "CultureBridge branding, design, text, and learning materials are protected. You may use materials for personal learning, not to resell them or claim them as your own.",
          "If you send feedback, you allow the administrator to use it to improve the service.",
        ],
      },
      {
        title: "Limitation of liability",
        body: [
          "The service is provided as-is for educational purposes. To the extent permitted by law, the administrator is not liable for decisions you make based on learning content.",
          "These terms may be updated. The latest version will be shown on this page.",
        ],
      },
    ],
    back: "Back to home",
    privacy: "Read the Privacy Policy",
  },
};

export default async function TermsPage() {
  const isId = (await getLocale()) === "id";
  const text = copy[isId ? "id" : "en"];

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-subtle">
        CultureBridge
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
        {text.title}
      </h1>
      <p className="mt-2 text-xs text-text-subtle">{text.updated}</p>
      <p className="mt-6 text-sm leading-7 text-text-muted">{text.intro}</p>

      <div className="mt-10 space-y-8">
        {text.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-heading text-lg font-semibold text-fg">
              {section.title}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-text-muted">
              {section.body.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-4 border-t border-border pt-6 text-sm font-medium">
        <Link href="/" className="text-primary hover:underline">
          {text.back}
        </Link>
        <Link href="/privacy" className="text-primary hover:underline">
          {text.privacy}
        </Link>
      </div>
    </article>
  );
}
