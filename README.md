<div align="center">

  # CultureBridge
  ### Jembatan Menuju Pemahaman Budaya Lintas Negara

  [![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Sayayyan/IDN.git)
  [![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

  **Submission for IDN IT FEST 2026 - Web Development**

  **By Tim CultureBridge**

</div>

---

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Fitur Unggulan](#-fitur-unggulan)
- [Demo & Screenshot](#-demo--screenshot)
- [Teknologi](#-teknologi)
- [Arsitektur Sistem](#-arsitektur-sistem)
- [Instalasi & Setup](#-instalasi--setup)
- [Penggunaan](#-penggunaan)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Tim Developer](#-tim-pengembang)
- [Lisensi](#-lisensi)

---

## 👥 Tim Developer

| Nama | Peran | GitHub |
|------|-------|--------|
| **Sofian Bahtiar** | Full Stack Developer | [GitHub](https://github.com/Sayayyan) |
| **[Anggota 2]** | [Peran] | [GitHub] |
| **[Anggota 3]** | [Peran] | [GitHub] |

---

## 🎯 Tentang Proyek

### Latar Belakang

Belajar tentang budaya negara lain sering kali terasa asing dan menakutkan. Informasi budaya tersebar di banyak sumber tanpa alur belajar yang jelas, sehingga orang yang ingin memahami adat istiadat, komunikasi, dan etika suatu negara tidak tahu harus mulai dari mana. Selain itu, banyak sumber yang menampilkan stereotip budaya yang tidak akurat dan berlebihan.

### Solusi yang Ditawarkan

CultureBridge adalah platform pembelajaran budaya yang terstruktur dengan alur belajar jelas: **Bahan Belajar → Latihan → Simulasi → Kuis → Journey Selesai**. Setiap tahap dikunci secara server-side hingga tahap sebelumnya diselesaikan, memastikan pembelajaran berjalan berurutan dan terukur. Melalui sistem **Culture Path**, pengguna menempuh satu negara fokus pada satu waktu, menyelesaikan seluruh journey-nya, lalu membuka negara berikutnya — seperti mengumpulkan stempel di passport budaya.

### Tujuan Proyek

- 🎯 **Tujuan Utama**: Menyediakan alur belajar budaya yang terstruktur, terukur, dan memotivasi hingga pengguna benar-benar menyelesaikan perjalanan budayanya
- 📊 **Target Pengguna**: Pelajar, mahasiswa, dan masyarakat umum yang ingin memahami budaya negara lain sebelum berinteraksi atau berkunjung
- 💡 **Value Proposition**: Prasyarat tahapan di-enforce backend (bukan hanya UI), konten budaya non-stereotip ("commonly", "in many situations"), gamifikasi XP + achievement + passport, dan dukungan dua bahasa (Indonesia/English)

---

## ✨ Fitur Unggulan

### Fitur Utama

| Fitur | Deskripsi | Keunggulan |
|----------|--------------|---------------|
| **Learning Materials** | Bahan belajar database-driven dengan sections terstruktur (culture note, expression, tip, key takeaway) | Konten dinamis via CMS admin, bukan hardcode |
| **Prerequisite 4 Tahap** | Lock tahapan Bahan Belajar → Latihan → Simulasi → Kuis di-enforce backend dengan error terstruktur | Tidak bisa di-skip dari sisi client — progres benar-benar terukur |
| **Culture Path** | Satu Active Culture per pengguna; negara lain bisa dipreview tapi tidak bisa dimulai | Fokus belajar satu negara sampai selesai, seperti perjalanan sungguhan |
| **Gamifikasi & Passport** | XP, level, achievement, dan stempel passport otomatis saat journey selesai | Motivasi berkelanjutan dengan progres yang terlihat |

### Fitur Tambahan

- **Simulasi Percakapan** - Latihan skenario komunikasi nyata per negara
- **Kuis Adaptif per Journey** - Threshold kelulusan dapat dikonfigurasi per kuis
- **Admin CMS Lengkap** - Kelola negara, journey, materi, kuis, dan sections dari panel admin
- **Dukungan Dua Bahasa** - Seluruh UI tersedia dalam Bahasa Indonesia dan English
- **Dark Mode** - Tampilan gelap yang konsisten di seluruh halaman
- **Progress Dashboard** - Ringkasan progres dengan rekomendasi langkah berikutnya (`nextAction`)

---

## 📸 Demo & Screenshot

### Live Demo

🔗 **[Kunjungi Website](http://localhost:3000)** _(jalankan lokal — lihat [Instalasi](#️-instalasi--setup))_

### Screenshot Aplikasi

<div align="center">
  <img src="docs/screenshots/landing.png" alt="Homepage" width="800"/>
  <p><em>Landing Page - Tampilan utama aplikasi</em></p>

  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="800"/>
  <p><em>Dashboard - Ringkasan progres dan langkah berikutnya</em></p>

  <img src="docs/screenshots/explore.png" alt="Jelajahi Budaya" width="800"/>
  <p><em>Jelajahi Budaya - Kartu negara dengan warna aksen dan status progres</em></p>
</div>

### Video Demo

📹 **[Link Video Demo](#)** _(opsional)_

---

## 🛠️ Teknologi

### Tech Stack

#### Frontend
```
Framework    : Next.js 16 (App Router, React 19)
UI Library   : Tailwind CSS 4
State Mgmt   : React Context (locale/theme) + Server Components
Type Safety  : TypeScript
```

#### Backend
```
Runtime      : PHP 8.3
Framework    : Laravel 13 (API-only)
Database     : MySQL
Auth         : Laravel Sanctum (cookie-based, BFF pattern)
```

#### DevOps & Tools
```
Testing      : PHPUnit (backend), ESLint + Next Build (frontend)
Code Style   : Laravel Pint, ESLint
Deployment   : Local development (Laragon)
```

### Alasan Pemilihan Teknologi

| Teknologi | Alasan Pemilihan |
|-----------|------------------|
| **Next.js 16** | Server Components memungkinkan fetching data di server dengan token aman, plus routing App Router yang modern |
| **Laravel 13 (API-only)** | Ecosystem matang untuk API: Sanctum untuk auth cookie yang aman dari XSS, Eloquent ORM, dan testing bawaan yang kuat |
| **MySQL** | Relasi data progres pengguna (journeys, lessons, attempts) bersifat relasional dan butuh konsistensi transaksional |
| **BFF Pattern** | Frontend Next.js menjadi proxy ke Laravel — token auth tidak pernah terekspos ke browser |

### Dependencies Utama

```json
{
  "frontend": {
    "next": "16.4.0",
    "react": "19.3.0",
    "tailwindcss": "^4"
  },
  "backend": {
    "laravel/framework": "^13.17",
    "laravel/sanctum": "^4.0"
  }
}
```

---

## 🏗️ Arsitektur Sistem

### System Architecture

```
Browser (React SPA via Next.js)
        │  fetch /api/* (same-origin)
        ▼
Next.js BFF Layer (Route Handlers / SSR)
        │  http + Sanctum cookie cb_auth_token
        ▼
Laravel API (api-only)  ──►  MySQL
        │
        ├── ProgressionService  (gating 4 tahap, journey completion)
        ├── ProgressService     (lesson/journey progress, XP)
        ├── QuizService         (attempt, scoring, pass threshold)
        └── XpService           (gamifikasi idempoten)
```

### Database Schema

```
users ──┬── user_profiles (active_country_id, onboarding)
        ├── user_journey_progress (stage timestamps, completed_at)
        ├── user_lesson_progress (started_at, completed_at nullable)
        ├── xp_logs / achievements
        └── quiz_attempts / scenario_attempts

countries ──► journeys (is_required) ──┬── lessons (is_published, is_required)
                                       │        └── lesson_sections (typed content)
                                       ├── scenarios
                                       └── quizzes (pass_threshold) ──► questions/answers
```

### Folder Structure

```
IDN/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/Api/   # Endpoint controllers
│   │   ├── Services/               # Business logic (Progression, XP, Quiz)
│   │   └── Models/
│   ├── database/migrations/
│   ├── database/seeders/            # Konten budaya + backfill
│   └── tests/Feature/               # 59 test, 257 assertion
├── frontend/                # Next.js App
│   ├── app/(public)/                # Halaman publik (landing, journeys)
│   ├── app/(app)/                   # Halaman auth (dashboard, explore, ...)
│   ├── src/components/              # UI + layout components
│   ├── src/features/                # Feature modules (explore, admin, ...)
│   ├── src/services/                # API client (BFF)
│   └── src/types/                   # TypeScript types
├── docs/                    # Dokumentasi tambahan
└── README.md
```

---

## ⚙️ Instalasi & Setup

### Prerequisites

Pastikan Anda telah menginstall:
- **PHP** (v8.3 atau lebih tinggi)
- **Composer**
- **Node.js** (v18.x atau lebih tinggi)
- **MySQL**
- **Git**

### Langkah Instalasi

#### 1️⃣ Clone Repository

```bash
git clone https://github.com/Sayayyan/IDN.git
cd IDN
```

#### 2️⃣ Install Dependencies

```bash
# Backend
cd backend
composer install

# Frontend
cd ../frontend
npm install
```

#### 3️⃣ Setup Environment Variables

```bash
# Backend
cp backend/.env.example backend/.env
php artisan key:generate
```

Isi konfigurasi database di `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=culturebridge
DB_USERNAME=root
DB_PASSWORD=
```

Buat file `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

#### 4️⃣ Setup Database

```bash
cd backend

# Jalankan migrasi + seeder (konten budaya & akun demo)
php artisan migrate --seed
```

#### 5️⃣ Run Development Server

```bash
# Terminal 1 — backend (dari folder backend)
powershell -File start-dev.ps1
# atau: php artisan serve --host=127.0.0.1 --port=8000

# Terminal 2 — frontend (dari folder frontend)
npm run dev
```

Backend berjalan di `http://localhost:8000`, frontend di `http://localhost:3000`

---

## 🚀 Penggunaan

### Menjalankan Aplikasi

```bash
# Frontend
npm run dev        # Development mode
npm run build      # Production build
npm run start      # Start production server
npm run lint       # ESLint

# Backend (dari folder backend)
php artisan test --compact          # Jalankan test suite
vendor/bin/pint --dirty --format agent   # Code style fixer
```

### User Guide

#### Untuk Pengguna Umum

1. **Registrasi/Login**: Daftar via halaman register atau login dengan akun demo dari seeder
2. **Onboarding**: Pilih budaya yang ingin dipelajari dan tingkat pengalaman
3. **Jelajahi Budaya**: Buka tab Jelajah, pilih negara, dan mulai journey yang tersedia
4. **Bahan Belajar**: Baca materi per section, klik "Tandai Selesai & Lanjutkan" setelah selesai
5. **Latihan → Simulasi → Kuis**: Selesaikan tahap berurutan; tahap terkunci terbuka otomatis
6. **Culture Path**: Setelah semua journey wajib selesai, pilih budaya berikutnya dan kumpulkan stempel passport

#### Untuk Admin

1. **Akses Admin Panel**: Login dengan akun ber-role admin, menu admin tersedia di sidebar
2. **Kelola Konten**: Tambah/ubah negara, journey, dan learning materials beserta sections-nya
3. **Kelola Kuis**: Atur soal dan pass threshold per journey

---

## 📚 API Documentation

### Base URL

```
Development: http://localhost:8000/api
```

### Endpoints

#### Authentication

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

#### Learning & Progress

```http
GET  /api/countries                      # Daftar negara
GET  /api/journeys/{slug}/materials      # Bahan belajar per journey
GET  /api/journeys/{slug}/materials/{m}  # Detail materi (mencatat started)
POST /api/materials/{lesson}/start       # Mulai materi
POST /api/materials/{lesson}/complete    # Tandai selesai (idempoten)
POST /api/journeys/{journey}/practice/complete
POST /api/scenarios/{id}/attempts        # Mulai simulasi (423/403 bila terkunci)
POST /api/quizzes/{id}/attempts          # Mulai kuis (locked server-side)
GET  /api/me/progress                    # Progres + activeCulture + nextAction
GET  /api/me/progress/journeys/{id}      # Detail stage per journey
GET  /api/me/culture-path                # Status culture path
POST /api/cultures/{country}/start       # Mulai budaya (1 aktif pada satu waktu)
```

### Example Request

```javascript
// Login (cookie-based via BFF)
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});
```

Tahapan terkunci mengembalikan error terstruktur:

```json
{
  "code": "PREREQUISITE_NOT_COMPLETED",
  "message": "Complete the previous learning stages to unlock this stage.",
  "required_stage": "materials",
  "stage_access": { "materials": true, "practice": false, "scenario": false, "quiz": false }
}
```

📖 **[Dokumentasi API Lengkap](./docs/README.md)**

---

## 🧪 Testing

### Running Tests

```bash
# Backend feature tests (59 test, 257 assertion)
cd backend
php artisan test --compact

# Frontend lint & build check
cd ../frontend
npm run lint
npm run build
```

### Test Coverage

Test suite mencakup:
- **Learning Material Progression** — start/complete materi, idempotensi, gating
- **Quiz Stage Lock** — kuis terkunci tanpa simulasi selesai, XP per kelulusan
- **Culture Path** — satu active culture, negara kedua terblokir, completion
- **Admin CMS** — CRUD materi + sections dengan validasi tipe
- **Auth & Onboarding** — registrasi, login, profil

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE) - lihat file LICENSE untuk detail lebih lanjut.

---

<div align="center">

  **Made with ❤️ by Tim CultureBridge for IDN IT FEST 2026**

</div>
