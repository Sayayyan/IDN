# Panduan Deploy CultureBridge (Vercel + TiDB Cloud)

> Butuh deploy di server sendiri? Gunakan Docker Compose: lihat [`DOCKER.md`](DOCKER.md).

Seluruh layanan di bawah ini gratis. Hasil akhirnya:

| Bagian | Layanan | Contoh alamat |
|---|---|---|
| Frontend (Next.js) | Vercel, proyek pertama | `https://culturebridge.vercel.app` |
| Backend (Laravel API) | Vercel, proyek kedua (runtime `vercel-php`) | `https://culturebridge-api.vercel.app` |
| Database (MySQL) | TiDB Cloud Serverless | host `gateway01....tidbcloud.com`, port `4000` |

File konfigurasi yang sudah disiapkan di repository:

- `backend/vercel.json`: menjalankan Laravel dengan runtime PHP 8.3 di Vercel; cache dan log dipindah ke `/tmp`.
- `backend/api/index.php`: pintu masuk serverless; folder storage Laravel diarahkan ke `/tmp`.
- `backend/.vercelignore`: file yang tidak ikut diunggah.
- `backend/.env.production.example` dan `frontend/.env.production.example`: daftar variabel environment.

> Variabel `NEXT_PUBLIC_*` di frontend dibaca saat build. Setiap kali nilainya diubah di Vercel, lakukan **Redeploy** agar perubahan dipakai.

---

## Langkah 0: Persiapan

1. Pastikan semua perubahan sudah di-push ke branch `main`.
2. Ubah repository menjadi **public** (diwajibkan guidebook): GitHub → repository `IDN` → **Settings** → bagian paling bawah **Danger Zone** → **Change visibility** → **Public**.

## Langkah 1: Buat database di TiDB Cloud

1. Buka https://tidbcloud.com lalu daftar (bisa memakai akun GitHub atau Google).
2. Buat cluster: **Create Cluster** → pilih **Serverless** (gratis) → region **Singapore** (paling dekat) → **Create**.
3. Di halaman cluster, klik **Connect**:
   - Connect With: **General**.
   - Klik **Generate Password**, lalu **salin dan simpan** password-nya (hanya ditampilkan sekali).
   - Catat **Host**, **Port** (`4000`), dan **User** (bentuknya seperti `xxxxxxxx.root`).
4. Buka **SQL Editor** di cluster tersebut, lalu jalankan:
   ```sql
   CREATE DATABASE culturebridge;
   ```

## Langkah 2: Isi file `.env.production` di laptop

1. Di folder `backend`, salin template:
   ```bash
   cd backend
   copy .env.production.example .env.production
   ```
   (`.env.production` tidak ikut ter-commit, jadi password aman.)
2. Buat kunci aplikasi dan salin hasilnya ke `APP_KEY`:
   ```bash
   php artisan key:generate --show
   ```
3. Isi `DB_HOST`, `DB_USERNAME`, dan `DB_PASSWORD` dari Langkah 1. `DB_PORT=4000` dan `DB_DATABASE=culturebridge`.
4. Biarkan `MYSQL_ATTR_SSL_CA=C:/laragon/etc/ssl/cacert.pem` (file sertifikat dari Laragon, diperlukan karena TiDB mewajibkan koneksi aman).
5. Isi `ADMIN_SEED_PASSWORD` dengan password admin yang kuat.
6. Untuk akun demo juri: biarkan `SEED_DEMO_ACCOUNTS=true` dan isi `DEMO_ACCOUNT_PASSWORD` dengan password lain (jangan sama dengan password admin).

## Langkah 3: Isi database online (migrasi dan data awal)

Masih di folder `backend`:

```bash
php artisan migrate --seed --force --env=production
```

Perintah ini membuat semua tabel di TiDB dan mengisi budaya, journey, materi, latihan, kuis, misi, tim contoh, akun admin, dan akun demo. Kalau muncul error koneksi, periksa kembali host, user, password, dan `MYSQL_ATTR_SSL_CA`.

## Langkah 4: Deploy backend ke Vercel

1. Buka https://vercel.com dan masuk dengan akun GitHub.
2. **Add New...** → **Project** → pilih repository **IDN** → **Import**.
3. Atur proyek:
   - **Project Name**: misalnya `culturebridge-api`.
   - **Framework Preset**: **Other**.
   - **Root Directory**: klik **Edit** → pilih folder **`backend`**.
   - Build and Output Settings: biarkan bawaan.
4. Buka **Environment Variables** dan masukkan nilai dari `backend/.env.production`, **kecuali** `MYSQL_ATTR_SSL_CA` (sudah diatur oleh `vercel.json`):
   `APP_NAME`, `APP_KEY`, `APP_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `ADMIN_SEED_PASSWORD`, `SEED_DEMO_ACCOUNTS`, `DEMO_ACCOUNT_PASSWORD`, serta `GOOGLE_*` dan `MAIL_*` jika dipakai.
   `APP_URL`, `FRONTEND_URL`, dan `CORS_ALLOWED_ORIGINS` boleh diisi sementara; nanti diperbarui di Langkah 6.
5. Klik **Deploy** dan tunggu sampai selesai.
6. Uji di browser: buka `https://<nama-backend>.vercel.app/api/countries`. Jika muncul data JSON berisi daftar negara, backend sudah berjalan.

## Langkah 5: Deploy frontend ke Vercel

1. Di Vercel: **Add New...** → **Project** → pilih repository **IDN** yang sama → **Import**.
2. Atur proyek:
   - **Project Name**: misalnya `culturebridge`.
   - **Framework Preset**: **Next.js** (terdeteksi otomatis).
   - **Root Directory**: pilih folder **`frontend`**.
3. **Environment Variables**:
   - `NEXT_PUBLIC_API_URL` = `https://<nama-backend>.vercel.app/api` (perhatikan `/api` di akhir).
   - `NEXT_PUBLIC_APP_URL` = `https://<nama-frontend>.vercel.app`.
4. Klik **Deploy**.

## Langkah 6: Hubungkan backend dengan alamat frontend

1. Buka proyek **backend** di Vercel → **Settings** → **Environment Variables**, lalu perbarui:
   - `APP_URL` = `https://<nama-backend>.vercel.app`
   - `FRONTEND_URL` = `https://<nama-frontend>.vercel.app`
   - `CORS_ALLOWED_ORIGINS` = `https://<nama-frontend>.vercel.app`
2. Buka tab **Deployments** → titik tiga pada deployment teratas → **Redeploy**.
3. Jika `NEXT_PUBLIC_APP_URL` di frontend sempat diisi alamat yang salah, perbaiki lalu **Redeploy** frontend juga.

## Langkah 7 (opsional): Login dengan Google

1. Buka https://console.cloud.google.com → **APIs & Services** → **Credentials** → OAuth Client yang dipakai.
2. Di **Authorized redirect URIs**, tambahkan `https://<nama-frontend>.vercel.app/api/auth/google`.
3. Di proyek backend Vercel, isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `GOOGLE_REDIRECT_URI` (alamat yang sama dengan poin 2), lalu **Redeploy**.

## Langkah 8: Cek hasil deploy

Buka alamat frontend dan pastikan:

- [ ] Landing page tampil, ganti bahasa ID/EN berfungsi.
- [ ] Daftar akun baru berhasil dan masuk ke onboarding.
- [ ] Login `demo@culturebridge.test` dengan `DEMO_ACCOUNT_PASSWORD` langsung masuk ke dashboard.
- [ ] Jelajahi Budaya, Bahan Belajar, Latihan, Misi Budaya, Paspor, dan Papan Tim terbuka.
- [ ] Login admin `admin@culturebridge.test` dengan `ADMIN_SEED_PASSWORD` dapat membuka `/admin`.
- [ ] Tampilan rapi di ponsel.

Setelah berhasil, isi **live URL** di README dan di proposal (bagian Lampiran), lalu push.

---

## Catatan dan pemecahan masalah

- **Request pertama lambat**: wajar pada layanan serverless (cold start). Request berikutnya cepat.
- **Halaman error atau data tidak muncul**: buka proyek backend di Vercel → **Logs**. Pesan error Laravel tampil di sana.
- **`No application encryption key`**: `APP_KEY` belum diisi di Vercel.
- **Error koneksi database / SSL**: periksa `DB_*` di Vercel. Jangan menambahkan `MYSQL_ATTR_SSL_CA` di Vercel karena nilainya sudah ada di `vercel.json`.
- **Frontend masih memanggil alamat lama**: setelah mengubah `NEXT_PUBLIC_API_URL`, lakukan **Redeploy** frontend.
- **Email lupa kata sandi tidak terkirim**: isi pengaturan `MAIL_*` (misalnya SMTP Gmail dengan App Password) di backend Vercel, lalu Redeploy.
- **Deploy otomatis**: setiap push ke `main` akan men-deploy ulang kedua proyek secara otomatis. Perubahan struktur database tetap harus dijalankan dari laptop dengan `php artisan migrate --force --env=production`.
