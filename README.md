<div align="center">

# CultureBridge

**Platform pembelajaran budaya lintas negara dengan alur belajar terstruktur, gamifikasi, dan Culture Path.**

![Status](https://img.shields.io/badge/Status-Development-yellow?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Laravel%2013-red?style=flat-square&logo=laravel)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016-black?style=flat-square&logo=next.js)
![Database](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql)
![Tests](https://img.shields.io/badge/Tests-252%20passed-brightgreen?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

**Submission for IDN IT FEST 2026 - Web Development**

</div>

---

## Daftar Isi

| | |
|---|---|
| [1. Tentang Proyek](#1-tentang-proyek) | [6. Instalasi dan Setup](#6-instalasi-dan-setup) |
| [2. Fitur Unggulan](#2-fitur-unggulan) | [7. Penggunaan](#7-penggunaan) |
| [3. Metrik Proyek](#3-metrik-proyek) | [8. API Documentation](#8-api-documentation) |
| [4. Teknologi](#4-teknologi) | [9. Testing](#9-testing) |
| [5. Arsitektur Sistem](#5-arsitektur-sistem) | [10. Tim dan Lisensi](#10-tim-dan-lisensi) |

---

## 1. Tentang Proyek

### Latar Belakang

Belajar budaya negara lain sering terasa asing dan tidak terarah. Informasi budaya tersebar di banyak sumber tanpa alur belajar yang jelas, sehingga orang yang ingin memahami adat, komunikasi, dan etika suatu negara tidak tahu harus mulai dari mana. Di samping itu, banyak sumber menampilkan stereotip budaya yang tidak akurat.

### Solusi

CultureBridge menyediakan alur belajar yang jelas dan dipaksa berurutan:

```
Bahan Belajar  ->  Latihan  ->  Simulasi  ->  Kuis  ->  Journey Selesai
```

Setiap tahap dikunci di sisi backend dan hanya terbuka setelah tahap sebelumnya selesai. Melalui sistem **Culture Path**, pengguna menempuh satu negara fokus pada satu waktu, menyelesaikan seluruh journey wajibnya, lalu membuka negara berikutnya - seperti mengumpulkan stempel di passport budaya.

### Tujuan

| Aspek | Keterangan |
|---|---|
| **Tujuan Utama** | Alur belajar budaya yang terstruktur, terukur, dan memotivasi hingga tuntas |
| **Target Pengguna** | Pelajar, mahasiswa, dan masyarakat umum yang ingin memahami budaya negara lain |
| **Value Proposition** | Prasyarat tahap di-enforce backend, konten non-stereotip, gamifikasi, dukungan dua bahasa |

---

## 2. Fitur Unggulan

### Fitur Utama

| No | Fitur | Deskripsi |
|----|-------|-----------|
| 1 | **Learning Materials** | Bahan belajar database-driven dengan section terstruktur (culture note, expression, tip, key takeaway), topik, context materials opsional, dan Knowledge Checks opsional |
| 2 | **Latihan (Practice)** | Exercise authored tipe pilihan dan Word Builder, dinilai di server, opsional/required, dengan XP per item dan per tahap |
| 3 | **Prerequisite 4 Tahap** | Lock tahapan di-enforce backend dengan error terstruktur `PREREQUISITE_NOT_COMPLETED` |
| 4 | **Culture Path** | Satu Active Culture per pengguna; negara lain bisa dipreview tapi tidak bisa dimulai |
| 5 | **Gamifikasi dan Passport** | XP, achievement, dan stempel passport otomatis saat Culture Path selesai; riwayat XP tercatat idempoten |
| 6 | **Cross-Cultural Challenge** | Tantangan lintas pasangan budaya; katalog terbuka setelah dua Culture Path selesai, completion memberi XP dan masuk Passport |

### Fitur Pendukung

- **Culture Mission dan Decision Map** - simulasi percakapan bercabang; pilihan dan umpan balik tersimpan serta dapat dibuka kembali oleh pemilik attempt
- **Final Challenge / Kuis** - nilai kelulusan dapat dikonfigurasi per kuis; attempt dinilai server
- **Review Center dan Learning Mastery** - review diturunkan dari bukti attempt terbaru; mastery menampilkan formula dan bukti yang tersedia
- **Rekomendasi personal** - `nextAction` dan rekomendasi budaya aktif dihitung dari progres nyata
- **Culture Comparison** - membandingkan konteks dua budaya setelah materi keduanya selesai
- **Google OAuth dan pemulihan password** - tersedia di kode; memerlukan kredensial/SMTP untuk penggunaan nyata
- **Admin CMS** - kelola negara, kategori, journey, materi, section, Latihan, skenario, kuis, comparison, dan pengguna
- **Dua Bahasa** - UI dan konten terpilih tersedia dalam Bahasa Indonesia dan English
- **Dark Mode dan aksesibilitas** - tema, teks besar, kontras tinggi, serta preferensi kurangi gerakan
- **Progress Dashboard** - ringkasan progres, rekomendasi langkah berikutnya (`nextAction`), dan aktivitas terbaru

---

## 3. Metrik Proyek

### Kualitas Kode

Hasil regresi dan perintah verifikasi dicatat di [`docs/competition-enhancement.md`](docs/competition-enhancement.md). Jalankan ulang pengujian setelah perubahan; hasil pengujian lokal bukan jaminan bebas bug atau sertifikasi aksesibilitas.

### Komposisi Test Suite

| Kelompok Test | Cakupan |
|---|---|
| Learning Material Progression | start/complete materi, idempotensi, gating, section dan Knowledge Check |
| Practice (Latihan) | payload tanpa jawaban, grading server, Word Builder/pilihan, XP idempoten |
| Culture Mission & Decision Map | attempt, pilihan bercabang, penyelesaian terminal, akses pemilik |
| Quiz Stage Lock | kuis terkunci tanpa simulasi, threshold, XP per kelulusan |
| Culture Path | satu active culture, negara kedua terblokir, completion |
| Comparison & Cross-Cultural | publication gate, unlock dua Culture Path, completion, XP/passport |
| Mastery, Review & Recommendation | bukti attempt, fallback, personalisasi |
| Auth, Onboarding, Keamanan & Admin CMS | registrasi, login, Google OAuth, reset password, throttle, CRUD materi dan validasi tipe |

### Performa API lokal

Belum ada benchmark beban yang dapat direproduksi untuk membuktikan peningkatan performa atau kapasitas pengguna. PHP built-in server hanya untuk pengembangan; `PHP_CLI_SERVER_WORKERS` tidak menyediakan multi-worker pada Windows. Gunakan web server produksi yang sesuai dan ukur ulang pada lingkungan deployment.

---

## 4. Teknologi

### Tech Stack

| Layer | Teknologi | Versi |
|-------|-----------|-------|
| Frontend Framework | Next.js (App Router, React 19) | 16.4.2 |
| Styling | Tailwind CSS | 4 |
| Bahasa | TypeScript | 5 |
| Backend Framework | Laravel (API-only) | 13 |
| Database | MySQL | 8 |
| Authentication | Laravel Sanctum (cookie-based, BFF pattern) | 4 |
| Code Style | Laravel Pint, ESLint | - |
| Testing | PHPUnit | 11 |

### Alasan Pemilihan Teknologi

| Teknologi | Alasan |
|-----------|--------|
| **Next.js 16** | Server Components memungkinkan fetching data di server dengan token aman, routing App Router yang modern |
| **Laravel 13** | Ekosistem matang untuk API: Sanctum untuk auth cookie yang aman dari XSS, Eloquent ORM, testing bawaan yang kuat |
| **MySQL** | Relasi progres pengguna (journeys, lessons, attempts) bersifat relasional dan butuh konsistensi transaksional |
| **BFF Pattern** | Frontend Next.js menjadi proxy ke Laravel, token auth tidak pernah terekspos ke browser |

---

## 5. Arsitektur Sistem

### Diagram Arsitektur

```mermaid
graph TB
    subgraph Browser
        A[React UI - Next.js App Router]
    end
    subgraph BFF["BFF Layer - Next.js Server"]
        B[Route Handlers / SSR]
        C[Sanctum Cookie cb_auth_token]
    end
    subgraph API["Laravel API - api-only"]
        D[ProgressionService<br/>gating 4 tahap]
        E[ProgressService<br/>lesson dan journey progress]
        F[QuizService<br/>attempt dan scoring]
        G[XpService<br/>gamifikasi idempoten]
        I[CrossCulturalChallengeService<br/>unlock dan completion]
    end
    H[(MySQL)]

    A -->|fetch /api/* same-origin| B
    B --> C
    C -->|http + cookie| D
    D --> E
    D --> F
    E --> G
    API --> H
```

### Alur Belajar dan Gating

```mermaid
flowchart LR
    M[Bahan Belajar] -->|semua required selesai| P[Latihan]
    P -->|practice complete| S[Simulasi]
    S -->|attempt selesai| Q[Kuis]
    Q -->|nilai >= threshold| J[Journey Selesai]
    J -->|semua journey required selesai| C[Culture Path Selesai<br/>buka negara berikutnya]

    style M fill:#e0e7ff,stroke:#5b5fef
    style P fill:#e0e7ff,stroke:#5b5fef
    style S fill:#e0e7ff,stroke:#5b5fef
    style Q fill:#e0e7ff,stroke:#5b5fef
    style J fill:#dcfce7,stroke:#65a30d
    style C fill:#fef3c7,stroke:#e9a23b
```

### Database Schema

```mermaid
erDiagram
    users ||--o| user_profiles : has
    users ||--o{ user_journey_progress : has
    users ||--o{ user_lesson_progress : has
    users ||--o{ user_practice_progress : has
    users ||--o{ user_scenario_attempts : has
    users ||--o{ quiz_attempts : has
    users ||--o{ user_achievements : earns
    users ||--o{ xp_transactions : earns
    users ||--o{ passport_stamps : earns
    users ||--o{ cross_cultural_completions : completes

    countries ||--o{ journeys : has
    countries ||--o{ comparison_entries : has
    journeys ||--o{ lessons : contains
    lessons ||--o{ lesson_sections : contains
    lessons ||--o{ lesson_practices : contains
    lesson_practices ||--o{ lesson_practice_options : has
    journeys ||--o{ scenarios : has
    scenarios ||--o{ scenario_situations : has
    scenario_situations ||--o{ scenario_choices : has
    journeys ||--o{ quizzes : has
    quizzes ||--o{ quiz_questions : has
    quiz_questions ||--o{ quiz_options : has
    comparison_topics ||--o{ comparison_entries : groups
    cross_cultural_challenges ||--o{ cross_cultural_situations : has
    cross_cultural_situations ||--o{ cross_cultural_choices : has
    countries ||--o{ user_profiles : "origin/active"
```

ERD konseptual ini merangkum relasi utama; daftar kolom lengkap dan kelompok tabel ada di [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### Struktur Folder

```
IDN/
|-- backend/                      # Laravel API
|   |-- app/
|   |   |-- Http/Controllers/Api/ # Endpoint controllers
|   |   |-- Services/             # Business logic (Progression, XP, Quiz)
|   |   `-- Models/
|   |-- database/
|   |   |-- migrations/
|   |   `-- seeders/              # Konten budaya + backfill
|   |-- tests/Feature/            # 252 test, 2787 assertion
|   `-- start-dev.ps1             # Dev server (multi-worker tidak tersedia pada Windows)
|-- frontend/                     # Next.js App
|   |-- app/(public)/             # Halaman publik (landing, journeys)
|   |-- app/(app)/                # Halaman auth (dashboard, explore, ...)
|   |-- src/components/           # UI + layout components
|   |-- src/features/             # Feature modules (explore, admin, ...)
|   |-- src/services/             # API client (BFF)
|   `-- src/types/                # TypeScript types
`-- docs/                         # Dokumentasi tambahan
```

---

## 6. Instalasi dan Setup

### Prerequisites

- **PHP** 8.3 atau lebih tinggi
- **Composer**
- **Node.js** 18 atau lebih tinggi
- **MySQL** 8
- **Git**

### Langkah Instalasi

**1. Clone repository**

```bash
git clone https://github.com/Sayayyan/IDN.git
cd IDN
```

**2. Install dependencies**

```bash
# Backend
cd backend
composer install

# Frontend
cd ../frontend
npm install
```

**3. Setup environment variables**

```bash
# dari root repo
cp backend/.env.example backend/.env
cd backend
php artisan key:generate
```

Konfigurasi database di `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=culturebridge
DB_USERNAME=root
DB_PASSWORD=
```

Buat database MySQL lokal (sesuaikan kredensial bila perlu):

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS culturebridge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Buat file `frontend/.env.local` dari contoh:

```bash
cd ../frontend
cp .env.example .env.local
```

**4. Jalankan migrasi dan seeder**

```bash
cd ../backend
php artisan migrate --seed
```

Untuk database lokal kosong yang memang ingin di-reset, gunakan `php artisan migrate:fresh --seed`. Jangan jalankan `migrate:fresh` pada database yang sudah berisi progres pengguna.

**5. Jalankan development server**

```bash
# Terminal 1 - backend (dari folder backend)
powershell -File start-dev.ps1

# Terminal 2 - frontend (dari folder frontend)
npm run dev
```

Backend berjalan di `http://localhost:8000`, frontend di `http://localhost:3000`. Login dapat diuji dengan akun demo di bagian berikut.

---

## 7. Penggunaan

### Perintah Penting

| Perintah | Folder | Fungsi |
|----------|--------|--------|
| `powershell -File start-dev.ps1` | backend | Jalankan API pengembangan; pada Windows tetap single-worker |
| `php artisan test --compact` | backend | Jalankan test suite |
| `vendor/bin/pint --dirty` | backend | Perbaiki code style |
| `npm run dev` | frontend | Jalankan frontend development |
| `npm run build` | frontend | Production build |
| `npm run lint` | frontend | Cek kualitas kode |

### Akun Demo Lokal (non-production)

Akun berikut dibuat oleh `AdminUserSeeder` saat `APP_ENV` bukan `production` dan `ADMIN_SEED_PASSWORD` kosong:

| Peran | Email | Password |
|---|---|---|
| Admin | `admin@culturebridge.test` | `password123` |
| Learner | `sofian@culturebridge.test` | `password123` |

Di production, isi `ADMIN_SEED_PASSWORD` dengan password kuat; jika kosong, seeder admin berhenti dan tidak membuat akun demo. Jangan memakai kredensial demo di deployment publik.

### Panduan Pengguna

**Pengguna umum**

1. **Registrasi/Login** - daftar di halaman register atau login dengan akun demo dari seeder
2. **Onboarding** - pilih budaya yang ingin dipelajari dan tujuan belajar
3. **Jelajahi Budaya** - buka halaman Jelajah, pilih negara, dan mulai journey yang tersedia
4. **Bahan Belajar** - baca materi per section, jawab Knowledge Check bila ada, lalu klik "Tandai Selesai dan Lanjutkan"
5. **Latihan, Culture Mission, Kuis** - selesaikan tahap berurutan; Latihan dinilai server, Culture Mission menyimpan Decision Map, dan kuis memakai pass threshold
6. **Review, Mastery, Comparison, Cross-Cultural** - Review Center dan Learning Mastery menampilkan bukti belajar; Comparison terbuka setelah materi dua budaya selesai; Cross-Cultural terbuka setelah dua Culture Path selesai
7. **Culture Path** - setelah semua journey wajib selesai, pilih budaya berikutnya dan kumpulkan stempel Passport

**Admin**

1. **Akses Admin Panel** - login dengan akun ber-role admin
2. **Kelola Konten** - kelola negara (termasuk koordinat peta opsional), kategori, journey, materi, section, Latihan, skenario, kuis, dan comparison
3. **Kelola Pengguna dan Analitik** - lihat statistik, XP rules, dan pengguna dari panel admin
4. **Cross-Cultural Challenge** - endpoint CMS tersedia di API (`/api/admin/cross-cultural-challenges*`); halaman admin khususnya belum tersedia di frontend

---

## 8. API Documentation

### Base URL

```
http://localhost:8000/api
```

### Autentikasi

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/auth/register` | POST | Registrasi pengguna baru (rate-limited) |
| `/auth/login` | POST | Login dan menerbitkan token Sanctum (rate-limited) |
| `/auth/forgot-password` | POST | Minta tautan reset password; respons tidak mengungkap apakah email terdaftar |
| `/auth/reset-password` | POST | Reset password dengan token sekali pakai |
| `/auth/google/authorization-url` | GET | URL otorisasi Google OAuth |
| `/auth/google/callback` | POST | Menukar authorization code Google menjadi token/sesi |
| `/auth/logout` | POST | Mencabut token aktif (butuh `auth:sanctum`) |
| `/auth/me` | GET | Data pengguna saat ini (butuh `auth:sanctum`) |

Browser memakai BFF Next.js: `/api/auth?action=login|register|forgot|reset`, `DELETE /api/auth` untuk logout, dan `/api/auth/google` untuk OAuth. Token disimpan di cookie `httpOnly` `cb_auth_token`, bukan di `localStorage`.

### Katalog Publik

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/countries` | GET | Daftar negara |
| `/countries/{slug}` | GET | Detail negara |
| `/journeys` | GET | Daftar journey |
| `/journeys/{slug}` | GET | Detail journey |
| `/journeys/{slug}/lessons` | GET | Daftar lesson pada journey |
| `/journeys/{slug}/lessons/{lessonId}` | GET | Detail lesson |
| `/journeys/{slug}/quiz` | GET | Kuis untuk journey |
| `/scenarios/{scenario}` | GET | Skenario Culture Mission |
| `/quizzes/{quiz}` | GET | Metadata kuis |

### Learning, Progress, dan Gamifikasi (butuh `auth:sanctum`)

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/journeys/{slug}/materials` | GET | Daftar bahan belajar per journey |
| `/journeys/{slug}/materials/{material}` | GET | Detail materi |
| `/materials/{lesson}/start` | POST | Mulai materi |
| `/materials/{lesson}/complete` | POST | Tandai selesai (idempoten) |
| `/materials/{material}/checks/{section}` | POST | Submit Knowledge Check opsional |
| `/journeys/{slug}/practice` | GET | Payload Latihan tanpa jawaban benar |
| `/practices/{practice}/attempts` | POST | Submit jawaban Latihan (dinilai server) |
| `/journeys/{journey}/practice/complete` | POST | Selesaikan tahap Latihan; menolak jika latihan wajib belum benar |
| `/scenarios/{scenario}/attempts` | POST | Mulai Culture Mission |
| `/scenarios/attempts/{attempt}/choices` | POST | Pilih respons pada situasi |
| `/scenarios/attempts/{attempt}/complete` | POST | Selesaikan Culture Mission |
| `/scenarios/attempts/{attempt}` | GET | Decision Map milik pemilik attempt |
| `/me/mission-attempts` | GET | Riwayat Culture Mission |
| `/quizzes/{quiz}/attempts` | POST | Mulai Final Challenge/kuis |
| `/quizzes/attempts/{attempt}/submit` | POST | Submit jawaban kuis |
| `/me/quiz-attempts` | GET | Riwayat attempt kuis |
| `/me/progress` | GET | Progres, activeCulture, nextAction |
| `/me/learning-progress` | GET | Ringkasan progres belajar (active culture, journey, next action) untuk halaman Learning Mastery |
| `/me/progress/journeys/{journey}` | GET | Detail stage per journey |
| `/journeys/{journey}/stop` | DELETE | Jeda journey (status `paused`) dan lepas active culture terkait tanpa menghapus riwayat |
| `/lessons/{lesson}/complete` | POST | Tandai lesson selesai |
| `/me/culture-path` | GET | Status Culture Path |
| `/cultures/active` | DELETE | Lepas active culture tanpa menghapus riwayat |
| `/cultures/{country}/start` | POST | Mulai budaya (satu aktif pada satu waktu) |
| `/me/profile` | GET | Profil pengguna |
| `/me/onboarding` | POST | Simpan onboarding |
| `/me/passport` | GET | Data Culture Passport dan stempel |
| `/me/activity` | GET | Aktivitas pengguna |
| `/me/review` | GET | Review Center |
| `/me/mastery` | GET | Learning Mastery |
| `/me/recommendations` | GET | Rekomendasi personal |
| `/me/achievements` | GET | Semua achievement |
| `/me/achievements/unlocked` | GET | Achievement yang terbuka |
| `/culture-comparison` | GET | Culture Comparison untuk budaya yang memenuhi gate |
| `/cross-cultural` | GET | Katalog Cross-Cultural Challenge (terkunci sampai dua Culture Path selesai) |
| `/cross-cultural/{slug}` | GET | Detail tantangan yang terbuka |
| `/cross-cultural/{slug}/complete` | POST | Selesaikan tantangan; idempoten untuk XP/passport |

### Admin CMS (butuh `auth:sanctum` + role admin)

| Area | Endpoint utama |
|------|----------------|
| Analitik | GET `/admin/analytics/overview`, `/admin/analytics/xp-trend`, `/admin/analytics/top-journeys` |
| XP & achievement | GET `/admin/xp-rules`, `/admin/achievements` |
| Resource CRUD | `/admin/countries`, `/admin/categories` (tanpa `show`), `/admin/journeys`, `/admin/lessons`, `/admin/scenarios`, `/admin/quizzes`, `/admin/comparison-topics`, `/admin/comparison-entries`, `/admin/cross-cultural-challenges` |
| Materi | PUT `/admin/lessons/{lesson}/sections`; CRUD `/admin/lessons/{lesson}/expressions`, `/insights`, `/practices` |
| Skenario | POST/PUT/DELETE `/admin/scenarios/{scenario}/situations...` dan choices bersarang |
| Kuis | POST/PUT/DELETE `/admin/quizzes/{quiz}/questions...` |
| Cross-Cultural | POST/PUT/DELETE `/admin/cross-cultural-challenges/{challenge}/situations...` dan choices bersarang |
| Pengguna | GET `/admin/users`; GET/PATCH/DELETE `/admin/users/{user}`; POST `/admin/users/{user}/recalculate-xp` |

Daftar jalur nested lengkap ada di `backend/routes/api.php`.

### Contoh Response Error

Tahapan terkunci mengembalikan HTTP 403 dengan struktur konsisten:

```json
{
  "code": "PREREQUISITE_NOT_COMPLETED",
  "message": "Complete the previous learning stages to unlock this stage.",
  "required_stage": "materials",
  "stage_access": {
    "materials": true,
    "practice": false,
    "scenario": false,
    "quiz": false
  }
}
```

### Contoh Request

Contoh login melalui BFF Next.js (token ditangani cookie httpOnly oleh server):

```javascript
const response = await fetch('/api/auth?action=login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'sofian@culturebridge.test',
    password: 'password123'
  })
});
```

---

## 9. Testing

### Menjalankan Test

```bash
# Backend - 252 test, 2787 assertion
cd backend
php artisan test --compact

# Frontend - lint dan build
cd ../frontend
npm run lint
npm run build
```

### Ringkasan Hasil

| Pemeriksaan | Hasil |
|-------------|-------|
| Backend feature tests | 252/252 passed, 2787 assertions |
| Laravel Pint | 0 pelanggaran |
| ESLint | 0 error |
| Next.js production build | sukses |

PHPUnit backend memakai SQLite in-memory (`phpunit.xml`), sedangkan aplikasi lokal memakai MySQL. Alur MySQL (migrasi, seeder, login, halaman terautentikasi, dan endpoint utama) diverifikasi manual terhadap database lokal.

### Checklist Konfigurasi Produksi (Tanpa Secret)

Jangan memakai nilai demo lokal apa adanya. Sebelum deployment, pastikan environment produksi memiliki:

- `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` dan `FRONTEND_URL` HTTPS, serta origin CORS/stateful domains eksplisit (bukan `localhost`).
- `APP_KEY` terisi; `SESSION_ENCRYPT=true`; `SESSION_SECURE_COOKIE=true` di balik HTTPS; HSTS aktif di web server/reverse proxy.
- `ADMIN_SEED_PASSWORD` kuat (atau kosongkan agar seeder tidak membuat akun admin/demo), dan pastikan akun demo lokal tidak ikut ter-deploy.
- User MySQL khusus dengan hak minimum dan password kuat, bukan `root` tanpa password.
- Kredensial Google OAuth nyata dengan redirect URI terdaftar, serta SMTP/email provider nyata (dan queue worker bila diperlukan).
- Reverse proxy yang membatasi ukuran body/header; jangan memakai `php artisan serve` atau SQLite untuk produksi.
- Backup, monitoring, dan upgrade dependency diselesaikan oleh pemilik deployment; rincian risiko ada di [`docs/security-audit.md`](docs/security-audit.md).

### Batasan Operasional Saat Ini

- **Google OAuth** sudah memiliki kode, test, dan tombol login, tetapi kredensial `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` serta authorized callback `http://localhost:3000/api/auth/google` harus diisi di Google Cloud dan `backend/.env`.
- **Reset password** berfungsi, tetapi dengan `MAIL_MAILER=log` email hanya ditulis ke `backend/storage/logs/laravel.log`; halaman pemulihan memakai pesan generik (tidak mengungkap status akun atau nama mailer), jadi ambil tautan dari log saat demo lokal. Konfigurasikan SMTP nyata untuk pengiriman email.
- **Admin Cross-Cultural Challenge** baru tersedia sebagai API backend dan test; halaman CMS khusus di frontend belum ada.
- **Pipeline konten modul** (`build_module.py`, `modulCultureBridge.docx`) dan skrip lokal `verify-material-localization.cjs` belum tersedia di repo; konten hasil generate tersimpan di `backend/database/data/module_content.json` dan `frontend/src/lib/content-module-id.ts`.
- **Next.js 16.4.2** masih memunculkan peringatan upgrade keamanan pada kompilasi/build pertama; retry berhasil, tetapi upgrade dependency belum dilakukan.
- Risiko residual deployment dan keamanan tercatat di [`docs/security-audit.md`](docs/security-audit.md); jangan memakai konfigurasi demo lokal untuk produksi.

---

## 10. Tim dan Lisensi

### Tim Developer

| Nama | Peran | Kontak |
|------|-------|--------|
| **Sofian Bahtiar** | Full Stack Developer | [GitHub - Sayayyan](https://github.com/Sayayyan) |
| *Hanif Maulana G* | *front-end,ui/ux* | *-saya tidak narsis-* |
| *Anas Ahmad Arsyavi* | *Backend Developer* | [Github - Arsyvi](https://github.com/Arsyvi) |

### Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).

---

<div align="center">

**CultureBridge** - IDN IT FEST 2026

Dibuat oleh Tim bismillah akur

</div>
