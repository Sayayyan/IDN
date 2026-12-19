import Link from "next/link";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Kebijakan Privasi" : "Privacy Policy" };
}

const copy = {
  id: {
    title: "Kebijakan Privasi",
    updated: "Terakhir diperbarui: 21 Oktober 2026",
    intro:
      "CultureBridge memproses data secukupnya untuk menjalankan pengalaman belajar budaya. Halaman ini menjelaskan data apa yang disimpan, mengapa data itu diperlukan, dan pilihan yang tersedia untukmu.",
    sections: [
      {
        title: "Data yang diproses",
        body: [
          "Data akun: nama, alamat email, kata sandi yang disimpan dalam bentuk hash, peran akun, dan waktu pendaftaran.",
          "Jika kamu memakai login Google, kami menerima identitas akun Google yang diperlukan untuk masuk. Kami tidak menyimpan kata sandi Google-mu.",
          "Data profil dan preferensi: negara asal, tujuan belajar, minat budaya, bahasa, tema tampilan, dan pengaturan aksesibilitas.",
          "Data belajar: materi yang dibuka atau diselesaikan, latihan, pilihan Simulasi Budaya, jawaban kuis, XP, level, pencapaian, cap paspor, dan waktu aktivitas.",
          "Data teknis terbatas: cookie sesi untuk menjaga login dan catatan keamanan yang diperlukan untuk melindungi layanan.",
        ],
      },
      {
        title: "Mengapa data digunakan",
        body: [
          "Menyimpan progres belajar, menghitung XP dan pencapaian, serta menampilkan rekomendasi dan cap budaya.",
          "Menjaga keamanan akun, mencegah penyalahgunaan, dan memenuhi kebutuhan operasional layanan.",
          "Menghasilkan ringkasan agregat untuk pengelola platform. Ringkasan admin tidak menampilkan kata sandi atau isi percakapan pribadi.",
        ],
      },
      {
        title: "Penyimpanan dan berbagi",
        body: [
          "Data belajar disimpan di basis data backend CultureBridge. Cookie sesi dan preferensi tampilan dapat disimpan di browser.",
          "Kami tidak menjual data pribadi. Data hanya diakses oleh pengelola yang berwenang atau penyedia layanan yang diperlukan untuk menjalankan aplikasi, seperti layanan email atau login Google bila diaktifkan.",
          "Konten budaya yang tampil di katalog bersifat publik. Progres dan jawaban kuis individual tidak ditampilkan ke pengguna lain.",
        ],
      },
      {
        title: "Masa simpan dan pilihanmu",
        body: [
          "Data disimpan selama akun digunakan atau selama diperlukan untuk menjalankan layanan. Kamu dapat meminta akses, koreksi, atau penghapusan data melalui pengelola platform.",
          "Menghapus akun akan menghapus data yang terkait, kecuali data yang wajib disimpan untuk keperluan keamanan atau hukum.",
          "Kamu dapat menghapus preferensi tampilan di browser dengan membersihkan data situs. Ini tidak menghapus progres belajarmu di backend.",
        ],
      },
      {
        title: "Keamanan",
        body: [
          "Kata sandi tidak disimpan dalam bentuk teks biasa. Akses ke endpoint yang mengubah progres atau konten memerlukan autentikasi dan otorisasi di backend.",
          "Tidak ada sistem yang sepenuhnya bebas risiko. Jika kamu menemukan masalah keamanan, laporkan kepada pengelola platform tanpa membagikan data akun kepada publik.",
        ],
      },
    ],
    back: "Kembali ke beranda",
    terms: "Baca Ketentuan Layanan",
  },
  en: {
    title: "Privacy Policy",
    updated: "Last updated: 21 October 2026",
    intro:
      "CultureBridge processes only the data needed to run the cultural learning experience. This page explains what is stored, why it is needed, and the choices available to you.",
    sections: [
      {
        title: "Data we process",
        body: [
          "Account data: name, email address, hashed password, account role, and registration time.",
          "If you use Google login, we receive the Google account identity needed to sign you in. We do not store your Google password.",
          "Profile and preferences: origin country, learning goal, culture interests, language, theme, and accessibility settings.",
          "Learning data: materials opened or completed, practice, Culture Simulation choices, quiz answers, XP, level, achievements, passport stamps, and activity timestamps.",
          "Limited technical data: a session cookie that keeps you signed in and security records needed to protect the service.",
        ],
      },
      {
        title: "Why we use it",
        body: [
          "To save learning progress, calculate XP and achievements, and show recommendations and culture stamps.",
          "To protect accounts, prevent abuse, and support the operational needs of the service.",
          "To produce aggregate summaries for platform administrators. Admin summaries do not expose passwords or private conversation content.",
        ],
      },
      {
        title: "Storage and sharing",
        body: [
          "Learning data is stored in the CultureBridge backend database. Session cookies and display preferences may be stored in your browser.",
          "We do not sell personal data. Data is accessed only by authorized administrators or service providers needed to run the application, such as email delivery or Google login when enabled.",
          "Published catalogue content is public. Individual progress and quiz answers are not shown to other learners.",
        ],
      },
      {
        title: "Retention and your choices",
        body: [
          "Data is retained while your account is in use or as needed to operate the service. You may request access, correction, or deletion through the platform administrator.",
          "Deleting your account removes associated data, except records that must be retained for security or legal reasons.",
          "You can clear display preferences by clearing site data in your browser. This does not remove your learning progress from the backend.",
        ],
      },
      {
        title: "Security",
        body: [
          "Passwords are not stored as plain text. Endpoints that change progress or content require backend authentication and authorization.",
          "No system is completely risk-free. If you find a security issue, report it to the platform administrator without sharing account data publicly.",
        ],
      },
    ],
    back: "Back to home",
    terms: "Read the Terms of Service",
  },
};

export default async function PrivacyPage() {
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
        <Link href="/terms" className="text-primary hover:underline">
          {text.terms}
        </Link>
      </div>
    </article>
  );
}
