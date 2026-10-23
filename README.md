<div align="center">

# CultureBridge

**Platform pembelajaran budaya lintas negara dengan alur belajar terstruktur, gamifikasi, dan Culture Path.**

![Status](https://img.shields.io/badge/Status-Development-yellow?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Laravel%2013-red?style=flat-square&logo=laravel)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016-black?style=flat-square&logo=next.js)
![Database](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql)
![Tests](https://img.shields.io/badge/Tests-59%20passed-brightgreen?style=flat-square)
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
| 1 | **Learning Materials** | Bahan belajar database-driven dengan section terstruktur: culture note, expression, tip, key takeaway |
| 2 | **Prerequisite 4 Tahap** | Lock tahapan di-enforce backend dengan error terstruktur `PREREQUISITE_NOT_COMPLETED` |
| 3 | **Culture Path** | Satu Active Culture per pengguna; negara lain bisa dipreview tapi tidak bisa dimulai |
| 4 | **Gamifikasi dan Passport** | XP, achievement, dan stempel passport otomatis saat journey selesai |

### Fitur Pendukung

- **Simulasi Percakapan** - latihan skenario komunikasi nyata per negara
- **Kuis dengan Threshold** - nilai kelulusan dapat dikonfigurasi per kuis
- **Admin CMS** - kelola negara, journey, materi, section, dan kuis
- **Dua Bahasa** - seluruh UI tersedia dalam Bahasa Indonesia dan English
- **Dark Mode** - tampilan gelap yang konsisten di seluruh halaman
- **Progress Dashboard** - rekomendasi langkah berikutnya otomatis (`nextAction`)

---

## 3. Metrik Proyek

### Kualitas Kode

Hasil regresi dan perintah verifikasi dicatat di [`docs/competition-enhancement.md`](docs/competition-enhancement.md). Jalankan ulang pengujian setelah perubahan; hasil pengujian lokal bukan jaminan bebas bug atau sertifikasi aksesibilitas.

### Komposisi Test Suite

| Kelompok Test | Cakupan |
|---|---|
| Learning Material Progression | start/complete materi, idempotensi, gating |
| Quiz Stage Lock | kuis terkunci tanpa simulasi, XP per kelulusan |
| Culture Path | satu active culture, negara kedua terblokir, completion |
| Admin CMS | CRUD materi dan section dengan validasi tipe |
| Auth dan Onboarding | registrasi, login, profil |

### Performa API lokal

Belum ada benchmark beban yang dapat direproduksi untuk membuktikan peningkatan performa atau kapasitas pengguna. PHP built-in server hanya untuk pengembangan; `PHP_CLI_SERVER_WORKERS` tidak menyediakan multi-worker pada Windows. Gunakan web server produksi yang sesuai dan ukur ulang pada lingkungan deployment.

---

## 4. Teknologi

### Tech Stack

| Layer | Teknologi | Versi |
|-------|-----------|-------|
| Frontend Framework | Next.js (App Router, React 19) | 16.4.0 |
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
    users ||--o{ quiz_attempts : has
    users ||--o{ xp_logs : earns

    countries ||--o{ journeys : has
    journeys ||--o{ lessons : contains
    journeys ||--o{ scenarios : has
    journeys ||--o{ quizzes : has
    lessons ||--o{ lesson_sections : contains
    quizzes ||--o{ questions : contains
    countries ||--o| user_profiles : "active_country_id"

    user_profiles {
        bigint user_id
        bigint active_country_id
        boolean onboarding_completed
    }
    journeys {
        string slug
        boolean is_required
        boolean is_published
    }
    lessons {
        string slug
        boolean is_required
        boolean is_published
        int estimated_minutes
    }
    quizzes {
        int pass_threshold
        boolean is_published
    }
```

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
|   |-- tests/Feature/            # 59 test, 257 assertion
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
cp backend/.env.example backend/.env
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

Buat file `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

**4. Jalankan migrasi dan seeder**

```bash
cd backend
php artisan migrate --seed
```

**5. Jalankan development server**

```bash
# Terminal 1 - backend (dari folder backend)
powershell -File start-dev.ps1

# Terminal 2 - frontend (dari folder frontend)
npm run dev
```

Backend berjalan di `http://localhost:8000`, frontend di `http://localhost:3000`.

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

### Panduan Pengguna

**Pengguna umum**

1. **Registrasi/Login** - daftar di halaman register atau login dengan akun demo dari seeder
2. **Onboarding** - pilih budaya yang ingin dipelajari dan tingkat pengalaman
3. **Jelajahi Budaya** - buka tab Jelajah, pilih negara, mulai journey yang tersedia
4. **Bahan Belajar** - baca materi per section, klik "Tandai Selesai dan Lanjutkan"
5. **Latihan, Simulasi, Kuis** - selesaikan tahap berurutan; tahap terkunci terbuka otomatis
6. **Culture Path** - setelah semua journey wajib selesai, pilih budaya berikutnya

**Admin**

1. **Akses Admin Panel** - login dengan akun ber-role admin
2. **Kelola Konten** - tambah atau ubah negara, journey, materi, dan section
3. **Kelola Kuis** - atur soal dan pass threshold per journey

---

## 8. API Documentation

### Base URL

```
http://localhost:8000/api
```

### Autentikasi

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/auth/register` | POST | Registrasi pengguna baru |
| `/auth/login` | POST | Login, set cookie Sanctum |
| `/auth/logout` | POST | Hapus sesi |
| `/auth/me` | GET | Data pengguna saat ini |

### Learning dan Progress

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/countries` | GET | Daftar negara |
| `/journeys/{slug}/materials` | GET | Bahan belajar per journey |
| `/journeys/{slug}/materials/{material}` | GET | Detail materi (mencatat started) |
| `/materials/{lesson}/start` | POST | Mulai materi |
| `/materials/{lesson}/complete` | POST | Tandai selesai (idempoten) |
| `/journeys/{journey}/practice/complete` | POST | Selesaikan tahap latihan |
| `/scenarios/{id}/attempts` | POST | Mulai simulasi (terkunci bila prasyarat belum ada) |
| `/quizzes/{id}/attempts` | POST | Mulai kuis (terkunci server-side) |
| `/me/progress` | GET | Progres, activeCulture, nextAction |
| `/me/progress/journeys/{id}` | GET | Detail stage per journey |
| `/me/culture-path` | GET | Status culture path |
| `/cultures/{country}/start` | POST | Mulai budaya (satu aktif pada satu waktu) |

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

```javascript
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});
```

---

## 9. Testing

### Menjalankan Test

```bash
# Backend - 59 test, 257 assertion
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
| Backend feature tests | 59/59 passed, 257 assertions |
| Laravel Pint | 0 pelanggaran |
| ESLint | 0 error |
| Next.js production build | sukses |

---

## 10. Tim dan Lisensi

### Tim Developer

| Nama | Peran | Kontak |
|------|-------|--------|
| **Sofian Bahtiar** | Full Stack Developer | [GitHub - Sayayyan](https://github.com/Sayayyan) |
| *Hanif Maulana G* | *front-end,ui/ux* | *-saya tidak narsis-* |
| *[Anggota 3]* | *[Peran]* | *-  -* |

### Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).

---

<div align="center">

**CultureBridge** - IDN IT FEST 2026

Dibuat oleh Tim bismillah akur

</div>
