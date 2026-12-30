<div align="center">

<img src="docs/screenshots/logo.png" alt="Logo CultureBridge" height="140" />

# CultureBridge

**Tahu bahasanya belum berarti tahu cara berkomunikasi.**
Platform belajar budaya lintas negara lewat materi, latihan, simulasi situasi nyata, dan passport budaya.

![Status](https://img.shields.io/badge/Status-Development-yellow?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel_13-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP_8.3-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_8-4479A1?style=flat-square&logo=mysql&logoColor=white)

**Submission for IDN IT FEST 2026 · Web Development**

</div>

---

## Daftar Isi

1. [Tentang CultureBridge](#1-tentang-culturebridge)
2. [Tech Stack](#2-tech-stack)
3. [Fitur Utama](#3-fitur-utama)
4. [Screenshot](#4-screenshot)
5. [Alur Aplikasi](#5-alur-aplikasi)
6. [Arsitektur Sistem](#6-arsitektur-sistem)
7. [Instalasi dan Setup](#7-instalasi-dan-setup)
8. [API Ringkas](#8-api-ringkas)
9. [Testing](#9-testing)
10. [Tim dan Lisensi](#10-tim-dan-lisensi)

---

## 1. Tentang CultureBridge

### Masalah

Belajar budaya negara lain sering terasa asing dan tidak terarah. Informasi tersebar di banyak sumber tanpa urutan belajar yang jelas, sehingga orang yang ingin memahami adat, cara berkomunikasi, dan etika suatu negara tidak tahu harus mulai dari mana. Banyak sumber juga menyajikan stereotip yang tidak akurat. Akibatnya, seseorang bisa paham *arti kata* tetapi tetap salah *cara menggunakannya*.

### Solusi

CultureBridge mengajarkan bahasa **di dalam situasi nyata**: kapan, mengapa, dan bagaimana sebuah ungkapan dipakai. Setiap perjalanan belajar (*journey*) mengikuti empat tahap yang wajib dilalui berurutan:

```
Bahan Belajar  →  Latihan  →  Simulasi Budaya  →  Kuis Akhir  →  Journey Selesai
```

Setiap tahap **dikunci di backend** dan baru terbuka setelah tahap sebelumnya selesai. Melalui **Culture Path**, pengguna fokus pada satu budaya aktif, menuntaskan semua journey wajibnya, lalu mendapat **cap di Paspor Budaya** dan bisa membuka budaya berikutnya.

### Tujuan

| Aspek | Keterangan |
|---|---|
| **Tujuan utama** | Alur belajar budaya yang terstruktur, terukur, dan memotivasi hingga tuntas |
| **Target pengguna** | Pelajar, mahasiswa, dan masyarakat umum yang ingin memahami budaya negara lain |
| **Nilai lebih** | Prasyarat tahap di-enforce backend, konten non-stereotip, gamifikasi jujur (XP hanya dari aktivitas nyata), dua bahasa |

Budaya yang tersedia saat ini: 🇮🇩 **Indonesia**, 🇯🇵 **Jepang**, 🇰🇷 **Korea Selatan**, dan 🇬🇧 **Britania Raya**. Semuanya dapat ditambah lewat Admin CMS.

---

## 2. Tech Stack

| Layer | Teknologi | Peran |
|---|---|---|
| **Frontend** | Next.js 16 (App Router) + React 19 | UI, Server Components, BFF (Backend-for-Frontend) |
| **Bahasa** | TypeScript 5 | Type safety di seluruh frontend |
| **Styling** | Tailwind CSS 4 | Design system, dark mode, mode kontras tinggi |
| **Backend** | Laravel 13 (API-only), PHP 8.3 | REST API, business logic, gating tahap belajar |
| **Auth** | Laravel Sanctum 4 + cookie httpOnly | Token tidak pernah terekspos ke JavaScript browser |
| **Database** | MySQL 8 | Data relasional: progres, attempt, XP, passport |
| **Testing** | PHPUnit 12 | Feature test untuk API & aturan progres |
| **Code style** | Laravel Pint, ESLint 9 | Konsistensi kode |

### Alasan Pemilihan

| Teknologi | Alasan |
|---|---|
| **Next.js** | Server Components memungkinkan fetching data di server dengan token aman; App Router modern |
| **Laravel** | Ekosistem API matang: Sanctum, Eloquent ORM, dan testing bawaan yang kuat |
| **MySQL** | Progres pengguna (journey, materi, attempt) bersifat relasional dan butuh konsistensi transaksional |
| **Pola BFF** | Next.js menjadi proxy ke Laravel sehingga token auth hanya hidup di cookie httpOnly |

---

## 3. Fitur Utama

| Fitur | Deskripsi |
|---|---|
| 🧭 **Onboarding personal** | Tiga langkah: asal negara, minat budaya, dan tujuan belajar untuk rekomendasi awal |
| 🗺️ **Jelajahi Budaya** | Katalog negara dengan tampilan daftar atau peta, topik budaya, dan daftar journey |
| 📖 **Bahan Belajar** | Materi terstruktur per section: catatan budaya, ungkapan, tips, dan poin penting, tersedia dalam dua bahasa (ID/EN) |
| ✍️ **Latihan** | Susun respons yang tepat untuk situasi tertentu; jawaban salah hanya diberi "coba lagi" tanpa membocorkan kunci |
| 🎭 **Simulasi Budaya** | Skenario percakapan nyata dengan pilihan respons, feedback, konteks budaya, dan Decision Map |
| 🎯 **Misi Budaya** | 11 misi dalam kategori Teknologi, Bahasa, dan Kepemimpinan, dengan pencarian, filter, tingkat kesulitan, dan estimasi waktu |
| 👥 **Papan Tim** | Tim lintas sekolah dengan peringkat berdasarkan jumlah XP anggota |
| 💬 **Ungkapan Hari Ini** | Satu ungkapan beserta konteks budayanya di dashboard, berganti setiap hari |
| ✅ **Kuis Akhir** | Kuis dengan nilai kelulusan (*pass threshold*) yang dapat diatur per kuis |
| 🔒 **Gating 4 tahap** | Tahap terkunci di server dengan error terstruktur `PREREQUISITE_NOT_COMPLETED` |
| 🛂 **Culture Path & Paspor Budaya** | Satu budaya aktif per pengguna; cap paspor otomatis saat semua journey wajib selesai |
| ⚖️ **Bandingkan Budaya** | Membandingkan cara dua budaya menghadapi situasi yang sama setelah materi keduanya selesai |
| 📈 **Perkembangan Belajar** | Ringkasan progres tiap tahap berdasarkan bukti aktivitas, bukan angka buatan |
| 🏆 **Gamifikasi** | XP, level, dan pencapaian. Mengulang aktivitas tidak menggandakan XP |
| 🛠️ **Admin CMS** | Kelola negara, kategori, journey, materi & section, latihan, skenario, kuis, perbandingan, XP rules, dan analitik |
| 🌗 **Aksesibilitas** | Bahasa Indonesia/English, dark mode, teks besar, kurangi gerakan, kontras tinggi |

---

## 4. Screenshot

### Landing Page
Halaman depan dibuka dengan pernyataan utama dan mainan interaktif: pilih budaya, lalu lihat bagaimana sapaan pagi kepada guru berubah beserta catatan budayanya. Cap paspor yang melayang mengisi sisi kiri dan kanan layar lebar.

![Landing page](docs/screenshots/01-landing.png)

Bagian **Jejak Budaya** menjelaskan jalur empat tahap lewat jalan lurus di tengah halaman. Saat di-scroll, kendaraan melaju mengikuti posisi baca dan berganti dari motor, mobil, bus, hingga pesawat di setiap tahap, tanpa menahan scroll. Landing juga memuat katalog budaya, fitur, dan bagian **Tentang YEN**.

![Jejak Budaya](docs/screenshots/01b-culture-trail.png)

### Registrasi & Masuk
Pengguna membuat akun dengan email/password atau Google lewat kartu form sederhana di tengah halaman.

![Registrasi](docs/screenshots/02-register.png)

![Masuk](docs/screenshots/02b-login.png)

### Onboarding
Tiga langkah singkat: asal, minat, dan tujuan belajar. Panel samping menjelaskan alasan setiap pertanyaan dan apa yang terjadi setelahnya, sedangkan strip di bawah form menampilkan alur belajar yang akan ditempuh di setiap journey.

![Onboarding](docs/screenshots/03-onboarding.png)

### Dashboard
Menampilkan Culture Path aktif, progres tiap tahap, XP, budaya yang sedang dipelajari, aktivitas belajar, **kartu ungkapan hari ini**, dan rekomendasi langkah berikutnya.

![Dashboard](docs/screenshots/04-dashboard.png)

### Jelajahi Budaya & Detail Journey
Pengguna memilih negara, lalu melihat alur belajar journey beserta status setiap tahap (selesai, aktif, atau terkunci).

| Jelajahi Budaya | Detail Journey |
|---|---|
| ![Jelajahi Budaya](docs/screenshots/05-explore.png) | ![Detail journey](docs/screenshots/06-journey.png) |

### Bahan Belajar
Reader materi dengan section bernomor, contoh percakapan, daftar materi di samping, dan tombol **Tandai Selesai**.

![Bahan belajar](docs/screenshots/07-material-reader.png)

### Latihan
Pelajar menyusun atau memilih respons yang tepat untuk situasi tertentu.

![Latihan](docs/screenshots/08-practice.png)

### Misi Budaya
11 misi lintas budaya dalam tiga kategori (**Teknologi**, **Bahasa**, **Kepemimpinan**), masing-masing dengan tingkat kesulitan, estimasi waktu, dan hadiah XP. Pelajar bisa mencari dan memfilter misi berdasarkan kategori, tingkat, dan status terbuka.

![Misi Budaya](docs/screenshots/09-culture-mission.png)

### Papan Tim
Pelajar membuat atau bergabung ke tim lintas sekolah (maksimal 10 anggota, satu tim per pelajar). Peringkat tim dihitung dari jumlah XP seluruh anggota, sehingga selalu sesuai dengan aktivitas nyata.

![Papan Tim](docs/screenshots/15-team-board.png)

### Paspor Budaya
Dokumen belajar pribadi: setiap budaya yang tuntas mendapatkan cap.

![Paspor budaya](docs/screenshots/10-passport.png)

### Perkembangan, Perbandingan, & Pencapaian

| Perkembangan Belajar | Bandingkan Budaya |
|---|---|
| ![Perkembangan belajar](docs/screenshots/11-mastery.png) | ![Bandingkan budaya](docs/screenshots/12-compare.png) |

![Pencapaian](docs/screenshots/13-achievements.png)

### Admin CMS
Admin mengelola seluruh konten (materi, latihan, skenario, kuis, perbandingan) dengan status draft/terbit.

![Admin CMS](docs/screenshots/14-admin-cms.png)

---

## 5. Alur Aplikasi

### Alur Pengguna

```mermaid
flowchart TD
    A[Landing Page] --> B{Punya akun?}
    B -- Belum --> C[Registrasi]
    B -- Sudah --> D[Login]
    C --> E[Onboarding<br/>asal · minat · tujuan]
    D --> F[Dashboard]
    E --> F
    F --> G[Jelajahi Budaya]
    G --> H[Pilih negara<br/>mulai Culture Path]
    H --> I[Pilih Journey]
    I --> J[Tahap belajar 1-4]
    J --> K{Semua journey<br/>wajib selesai?}
    K -- Belum --> I
    K -- Sudah --> L[Cap Paspor Budaya<br/>+ XP & pencapaian]
    L --> M[Buka budaya berikutnya]
    M --> N[Bandingkan Budaya]
    M --> G
```

### Alur Belajar & Gating Tahap

```mermaid
flowchart LR
    M[1. Bahan Belajar] -->|semua materi wajib selesai| P[2. Latihan]
    P -->|semua latihan wajib benar| S[3. Simulasi Budaya]
    S -->|attempt selesai| Q[4. Kuis Akhir]
    Q -->|nilai ≥ threshold| J[Journey Selesai]
    J -->|semua journey wajib selesai| C[Culture Path Selesai<br/>cap paspor]

    style M fill:#e0e7ff,stroke:#5b5fef
    style P fill:#e0e7ff,stroke:#5b5fef
    style S fill:#e0e7ff,stroke:#5b5fef
    style Q fill:#e0e7ff,stroke:#5b5fef
    style J fill:#dcfce7,stroke:#65a30d
    style C fill:#fef3c7,stroke:#e9a23b
```

Jika pengguna mencoba membuka tahap yang masih terkunci, API mengembalikan HTTP 403:

```json
{
  "code": "PREREQUISITE_NOT_COMPLETED",
  "message": "Complete the previous learning stages to unlock this stage.",
  "required_stage": "materials",
  "stage_access": { "materials": true, "practice": false, "scenario": false, "quiz": false }
}
```

### Alur Admin

```mermaid
flowchart LR
    A[Login admin] --> B[Admin Dashboard]
    B --> C[Buat konten sebagai draft<br/>negara · journey · materi · latihan · skenario · kuis]
    C --> D[Pratinjau seperti pelajar]
    D --> E[Terbitkan]
    E --> F[Konten tampil untuk pengguna]
    B --> G[Analitik & XP rules]
```

---

## 6. Arsitektur Sistem

```mermaid
graph TB
    subgraph Browser
        A[React UI - Next.js App Router]
    end
    subgraph BFF["BFF Layer - Next.js Server"]
        B[Route Handlers / SSR]
        C[Cookie httpOnly cb_auth_token]
    end
    subgraph API["Laravel API"]
        D[ProgressionService<br/>gating 4 tahap]
        E[ProgressService<br/>progres materi & journey]
        F[QuizService<br/>attempt & scoring]
        G[XpService<br/>gamifikasi idempoten]
    end
    H[(MySQL)]

    A -->|fetch /api/* same-origin| B
    B --> C
    C -->|Bearer token| D
    D --> E
    D --> F
    E --> G
    API --> H
```

### Skema Database (inti)

```mermaid
erDiagram
    users ||--o| user_profiles : has
    users ||--o{ user_journey_progress : has
    users ||--o{ user_lesson_progress : has
    users ||--o{ quiz_attempts : has
    users ||--o{ xp_logs : earns
    countries ||--o{ journeys : has
    journeys ||--o{ lessons : contains
    journeys ||--o{ scenarios : has
    journeys ||--o{ quizzes : has
    lessons ||--o{ lesson_sections : contains
    quizzes ||--o{ questions : contains
    countries ||--o| user_profiles : "active_country_id"
```

### Struktur Folder

```
IDN/
├── backend/                       # Laravel API
│   ├── app/Http/Controllers/Api/  # Endpoint controllers (user & admin)
│   ├── app/Services/              # Business logic (Progression, XP, Quiz)
│   ├── app/Models/
│   ├── database/migrations/
│   ├── database/seeders/          # Konten budaya & akun demo
│   └── tests/Feature/
├── frontend/                      # Next.js App
│   ├── app/(landing)/             # Landing page
│   ├── app/(auth)/                # Login, register, reset password
│   ├── app/(onboarding)/          # Onboarding
│   ├── app/(app)/                 # Dashboard, explore, passport, dll.
│   ├── app/(public)/              # Journey, materi, latihan, kuis, skenario
│   ├── app/(admin)/               # Admin CMS
│   ├── app/api/                   # BFF route handlers
│   ├── public/brand/              # Logo
│   └── src/                       # components, features, services, types
└── docs/                          # Dokumentasi & screenshot
```

---

## 7. Instalasi dan Setup

### Prasyarat

- PHP 8.3+ dan Composer
- Node.js 20+ dan npm
- MySQL 8
- Git

### Langkah

**1. Clone repository**

```bash
git clone https://github.com/Sayayyan/IDN.git
cd IDN
```

**2. Install dependencies**

```bash
cd backend && composer install
cd ../frontend && npm install
```

**3. Environment**

```bash
cd ../backend
cp .env.example .env
php artisan key:generate
```

Atur database di `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=culturebridge
DB_USERNAME=root
DB_PASSWORD=
```

Buat `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**4. Migrasi dan seeder**

```bash
cd backend
php artisan migrate --seed
```

**5. Jalankan server**

```bash
# Terminal 1: backend
cd backend
powershell -File start-dev.ps1     # atau: php artisan serve

# Terminal 2: frontend
cd frontend
npm run dev
```

Buka **http://localhost:3000**. Backend berjalan di `http://localhost:8000`.

### Jalankan dengan Docker (untuk server)

Jika Docker Engine + Docker Compose sudah terpasang di server, seluruh stack (frontend Next.js, backend Laravel, MySQL) bisa dijalankan dengan satu perintah dari root project:

```bash
docker compose up -d --build
```

Port frontend hanya di-bind ke `127.0.0.1:3000`, jadi akses publik lewat reverse proxy Nginx/Caddy (atau SSH tunnel untuk pengecekan lokal). Migrasi database, seeding awal, dan pembuatan `APP_KEY` berjalan otomatis saat container pertama kali start. Panduan lengkap (domain/HTTPS, ganti password, update, dan troubleshooting) ada di [`docs/DOCKER.md`](docs/DOCKER.md).

### Akun Demo (lokal)

Akun demo dibuat otomatis oleh `php artisan migrate --seed`. Untuk membuat ulang akun pengguna demo saja:

```bash
php artisan db:seed --class=DemoAccountSeeder
```

| Role | Email | Password | Keterangan |
|---|---|---|---|
| Admin | `admin@culturebridge.test` | `password123` | Akses Admin CMS (`AdminUserSeeder`) |
| Pengguna | `sofian@culturebridge.test` | `password123` | Akun baru, mulai dari onboarding (`DemoAccountSeeder`) |
| Pengguna | `demo@culturebridge.test` | `password123` | Onboarding sudah selesai, langsung ke dashboard (`DemoAccountSeeder`) |

> Akun pengguna demo tidak dibuat di production. Password memakai `ADMIN_SEED_PASSWORD` bila diisi; jika kosong, password lokal `password123` dipakai. Akun demo tidak diberi XP atau progres buatan.

### Perintah Penting

| Perintah | Folder | Fungsi |
|---|---|---|
| `php artisan test --compact` | backend | Jalankan test suite |
| `vendor/bin/pint --dirty` | backend | Rapikan code style |
| `npm run dev` | frontend | Development server |
| `npm run build` | frontend | Production build |
| `npm run lint` | frontend | Cek kualitas kode |

### Deploy Online

Frontend dan backend di-deploy ke **Vercel** (backend memakai runtime `vercel-php`), dengan database MySQL di **TiDB Cloud Serverless**. Semuanya gratis. Panduan langkah demi langkah ada di [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

Untuk server sendiri, gunakan Docker Compose: lihat [`docs/DOCKER.md`](docs/DOCKER.md).

---

## 8. API Ringkas

Base URL: `http://localhost:8000/api`

| Endpoint | Method | Fungsi |
|---|---|---|
| `/auth/register` · `/auth/login` · `/auth/logout` | POST | Autentikasi |
| `/me/onboarding` | POST | Simpan hasil onboarding |
| `/countries` | GET | Daftar negara/budaya |
| `/journeys/{slug}` | GET | Detail journey |
| `/journeys/{slug}/materials` | GET | Bahan belajar per journey |
| `/materials/{lesson}/start` · `/complete` | POST | Mulai / tandai selesai materi (idempoten) |
| `/journeys/{slug}/practice` | GET | Latihan journey |
| `/scenarios/{id}/attempts` | POST | Mulai simulasi (terkunci bila prasyarat belum ada) |
| `/quizzes/{id}/attempts` | POST | Mulai kuis (terkunci di server) |
| `/me/progress` | GET | Progres, budaya aktif, dan `nextAction` |
| `/me/culture-path` | GET | Status Culture Path |
| `/cultures/{country}/start` | POST | Mulai budaya (satu aktif dalam satu waktu) |
| `/cross-cultural` | GET | Daftar Misi Budaya beserta kategori, tingkat kesulitan, dan status |
| `/teams` | GET · POST | Papan Tim (peringkat) · buat tim baru |
| `/teams/{team}/join` · `/teams/membership` | POST · DELETE | Gabung tim · keluar dari tim |
| `/expressions/daily` | GET | Ungkapan hari ini |

Endpoint admin berada di bawah prefix `/admin/*` dan hanya dapat diakses akun ber-role admin.

---

## 9. Testing

```bash
# Backend: feature tests
cd backend
php artisan test --compact

# Frontend: lint & build
cd frontend
npm run lint
npm run build
```

Cakupan test meliputi progres materi, gating tahap, kuis & threshold, Culture Path, XP idempoten, Admin CMS, serta autentikasi & onboarding. Catatan verifikasi tambahan ada di [`docs/competition-enhancement.md`](docs/competition-enhancement.md).

---

## 10. Tim dan Lisensi

### Tim Developer

| Nama | Peran | Kontak |
|---|---|---|
| **Sofian Bahtiar** | Full Stack Developer | [GitHub - Sayayyan](https://github.com/Sayayyan) |
| **Hanif Maulana Gufron** | Front-end, UI/UX | [GitHub - Hanzyzy](https://github.com/Hanzyzy) |
| **Anas Ahmad Arsyafi** | Backend Developer | [GitHub - Arsyvi](https://github.com/Arsyvi) |

### Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).

---

<div align="center">

<img src="docs/screenshots/logo.png" alt="CultureBridge" height="56" />

**CultureBridge** · IDN IT FEST 2026

Dibuat oleh Tim bismillah akur

</div>
