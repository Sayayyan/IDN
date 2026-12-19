# Audit Keamanan CultureBridge

Tanggal audit: 21 Oktober 2026  
Cakupan: backend Laravel (`backend/`), BFF Next.js (`frontend/app/api/`), sesi/login, progress/latihan, CMS admin, header HTTP, dan konfigurasi deployment yang terlihat dari repositori.

## Ringkasan

Audit menemukan **satu kebocoran stack trace**, **dua celah integritas penilaian** (jawaban latihan bocor dan tahap Latihan bisa diselesaikan tanpa mengerjakan soal), **open redirect**, **CORS wildcard**, **header keamanan yang belum ada**, serta beberapa kelemahan pada BFF, pembatasan percobaan login, dan logout.

Semua temuan yang dapat diperbaiki di kode sudah diperbaiki dan diuji. Temuan yang bergantung pada keputusan deployment (password admin, kredensial database, rotasi secret Google, HTTPS, verifikasi email) didokumentasikan di bagian **Risiko residual**.

## Status setelah integrasi terbaru (19 Desember 2026)

Catatan ini ditambahkan setelah commit integrasi `77e41ef`; angka pada bagian bukti di bawah tetap merupakan snapshot audit 21 Oktober 2026.

- Verifikasi checkout terintegrasi: `252` backend tests / `2.787` assertions lulus; Pint, ESLint, dan production build Next.js `16.4.2` lulus.
- Regression test `AdminUserSeederTest` (3 tests) memverifikasi guard produksi dan akun demo terdokumentasi; full suite juga lulus dengan override `SESSION_ENCRYPT=true`.
- Risiko residual 1–7 dan 9–12 masih terbuka; butir 8 (nama mailer pada respons forgot-password) sudah ditutup setelah audit dan diverifikasi di kode saat ini. Konfigurasi lokal saat ini masih memakai `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` kosong, `MAIL_MAILER=log`, MySQL `root` tanpa password, dan akun demo `password123`; `.env` lokal dan template `.env.example` kini memakai `SESSION_ENCRYPT=true`. Jangan memakai konfigurasi demo lokal untuk produksi.
- Next.js `16.4.2` memunculkan peringatan upgrade keamanan pada kompilasi/build pertama (`SecurityFatalError`); retry dalam jendela 5 menit berhasil. Upgrade dependency belum dilakukan.
- Perubahan 19 Desember hanya template `.env.example` dan `.env` lokal (`SESSION_ENCRYPT=true`), regression test `AdminUserSeederTest`, dan dokumentasi; kode aplikasi/runtime tidak diubah.

## Temuan dan perbaikan

### SEC-01 — Endpoint admin tanpa login mengembalikan 500 + stack trace

**Fitur:** semua route API yang dilindungi (`GET /api/admin/users`, dan route terproteksi lain yang dipanggil tanpa `Accept: application/json`).

**Mengapa tidak aman:** Laravel mencoba mengarahkan tamu ke route bernama `login`, tetapi API tidak memiliki route tersebut. Hasilnya bukan 401, melainkan `500 Route [login] not defined` dengan stack trace lengkap karena `APP_DEBUG=true`. Stack trace membocorkan path absolut, versi framework, nama file, dan baris kode.

**Perbaikan:**
- `backend/app/Http/Middleware/ForceJsonResponse.php` memaksa request `api/*` memakai `Accept: application/json`.
- `backend/bootstrap/app.php` mengarahkan tamu API ke `null` (bukan route `login`) sehingga auth menghasilkan 401 JSON.
- `backend/.env` dan `backend/.env.example`: `APP_DEBUG=false`.
- `backend/public/index.php` menghapus header `X-Powered-By` secara global.

**Verifikasi:** `GET /api/admin/users` sekarang `401 {"message":"Unauthenticated."}` tanpa `exception`/`trace`; route 404 hanya mengembalikan pesan generik. Regression test: `SecurityHardeningTest::test_unauthenticated_api_requests_return_json_401_instead_of_a_debug_500`.

### SEC-02 — CORS wildcard

**Fitur:** semua endpoint API.

**Mengapa tidak aman:** tanpa `config/cors.php`, default Laravel memakai `Access-Control-Allow-Origin: *`. Siapa pun yang membuka halaman berbahaya dapat memanggil API dari browser. Walaupun aplikasi utama memakai BFF, API tetap dapat dipanggil langsung dan wildcard memperluas permukaan serangan.

**Perbaikan:** `backend/config/cors.php` dibuat dengan allow-list eksplisit dari `CORS_ALLOWED_ORIGINS`/`FRONTEND_URL`, method dan header terbatas, serta `supports_credentials=false`. `.env`/`.env.example` memuat origin lokal yang eksplisit.

**Verifikasi:** origin `https://evil.example` tidak menerima `Access-Control-Allow-Origin`; origin `http://localhost:3000` diterima. Test: `SecurityHardeningTest::test_cors_only_allows_the_configured_frontend_origin`. Tidak ada lagi wildcard atau refleksi origin penyerang.

### SEC-03 — Header keamanan backend belum ada

**Fitur:** seluruh respons API.

**Mengapa tidak aman:** tidak ada `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, atau `Permissions-Policy`; `X-Powered-By: PHP/8.3.33` membocorkan versi PHP.

**Perbaikan:** `backend/app/Http/Middleware/SecurityHeaders.php` ditambahkan ke grup middleware API (di-*prepend* agar ikut membungkus respons 401/403/422), berisi:
- CSP sangat ketat untuk JSON (`default-src 'none'; frame-ancestors 'none'; ...`);
- `nosniff`, `DENY` framing, `no-referrer`, Permissions-Policy;
- `Cache-Control: no-store`;
- HSTS hanya untuk HTTPS/production;
- penghapusan `X-Powered-By`.

**Verifikasi:** respons 200 dan 401 memiliki header tersebut; `X-Powered-By` hilang. Test: `SecurityHardeningTest::test_api_responses_include_security_headers`.

### SEC-04 — Jawaban benar latihan bocor pada percobaan pertama

**Fitur:** `POST /api/practices/{practice}/attempts` (Word Builder / pilihan).

**Mengapa tidak aman:** respons selalu menyertakan `tokens` berisi urutan jawaban benar, bahkan pada percobaan pertama yang salah. Ini melewati aturan “jawaban baru ditampilkan setelah dua percobaan” dan membuat latihan bisa dijawab benar tanpa memahami soal.

**Perbaikan:** `backend/app/Http/Controllers/Api/PracticeController.php` tidak lagi mengirim `tokens` pada respons submit. `revealedAnswer` tetap muncul setelah dua percobaan salah sebagai bantuan belajar yang memang dirancang.

**Verifikasi:** percobaan salah tidak lagi memiliki field `tokens`; test baru `PracticeTest::test_wrong_attempt_does_not_leak_the_correct_token_order`. Uji live dengan curl juga menunjukkan field `tokens` tidak ada.

### SEC-05 — Tahap Latihan bisa diselesaikan tanpa mengerjakan soal

**Fitur:** `POST /api/journeys/{journey}/practice/complete`.

**Mengapa tidak aman:** endpoint hanya memeriksa materi wajib. Setelah materi selesai, siapa pun bisa memanggil endpoint ini secara langsung tanpa menyelesaikan latihan. Tahap Latihan langsung “done”, Culture Mission terbuka, dan XP tahap diberikan. Ini melewati penilaian server-authoritative.

**Perbaikan:** `backend/app/Services/ProgressionService.php::completePractice()` sekarang menolak penyelesaian jika ada latihan wajib yang belum benar (`403 PRACTICE_INCOMPLETE`). Journey tanpa soal tetap memakai jalur manual lama. UI memang hanya menampilkan tombol “Selesaikan Latihan” saat tidak ada soal, sehingga alur normal tidak berubah.

**Verifikasi:** panggilan langsung setelah materi selesai tetapi sebelum soal dijawab menghasilkan 403; setelah soal dijawab benar, tahap selesai dan XP tetap idempoten. Test: `PracticeTest::test_practice_completion_requires_evidence_from_every_required_exercise`.

### SEC-06 — Open redirect pada login dan Google OAuth

**Fitur:** parameter `?redirect=` di `/login` dan `/api/auth/google`.

**Mengapa tidak aman:** validasi lama hanya `startsWith("/") && !startsWith("//")`. Nilai `/\evil.example` lolos, tetapi `new URL("/\\evil.example", "http://localhost:3000")` diselesaikan browser menjadi `http://evil.example/`. Penyerang dapat memakai link login resmi untuk mengarahkan korban ke situs lain setelah login.

**Perbaikan:** `frontend/src/lib/safe-redirect.ts` memvalidasi path yang di-*decode*, menolak backslash, karakter kontrol, `//`, dan hasil `URL` yang origin-nya berubah. Helper ini dipakai di halaman login dan route Google.

**Verifikasi:** browser test memakai `?redirect=%2F%5Cevil.example`; setelah login tetap di `localhost:3000`. Redirect internal yang sah (`/mastery`) tetap bekerja. 10/10 pemeriksaan browser keamanan lulus.

### SEC-07 — BFF tidak memeriksa Origin, ukuran body, 5xx, dan path admin

**Fitur:** `/api/auth`, `/api/admin/[...action]`, `/api/progress/[...action]`, `/api/onboarding`.

**Mengapa tidak aman:**
- mutation hanya bergantung pada cookie `SameSite=Lax`, tanpa pemeriksaan Origin eksplisit;
- `request.json()` tanpa batas ukuran dapat dipakai untuk menghabiskan memori;
- body 5xx/stack trace backend diteruskan apa adanya;
- path admin tidak divalidasi sehingga segmen `..` dapat mencoba keluar dari prefix `/admin`.

**Perbaikan:** `frontend/src/lib/request-security.ts` menyediakan `isSameOriginRequest()` dan `readJsonBody()` (batas 256 KB). Semua mutation BFF memakai pemeriksaan Origin; body divalidasi; respons 5xx diganti pesan 503 generik; proxy admin hanya menerima segmen `[A-Za-z0-9_-]+`.

**Verifikasi:** request lintas situs → 403; body 300 KB → 413; `/api/admin/%2e%2e/users` → 404; respons backend 5xx tidak lagi diteruskan mentah. Browser security check: 10/10 lulus.

### SEC-08 — Header CORS aneh pada route auth BFF

**Fitur:** `POST/DELETE /api/auth`.

**Mengapa tidak aman:** route mengirim `Access-Control-Allow-Credentials: true` tanpa `Access-Control-Allow-Origin`. Saat ini tidak langsung dieksploitasi, tetapi kombinasi header tersebut berbahaya jika suatu saat ada origin yang diizinkan, dan menunjukkan konfigurasi CORS yang tidak disengaja.

**Perbaikan:** header CORS dihapus dari route auth BFF; route hanya mengembalikan cookie httpOnly dan `Cache-Control: no-store`.

**Verifikasi:** login/logout browser tetap bekerja; tidak ada header kredensial lintas-origin pada route auth.

### SEC-09 — Throttle login global dan registrasi tanpa throttle

**Fitur:** `POST /api/auth/login`, `POST /api/auth/register`.

**Mengapa tidak aman:** `throttle:10,1` memakai IP backend. Karena semua request BFF berasal dari `127.0.0.1`, 10 kegagalan login dari satu pengguna dapat mengunci semua pengguna. Registrasi tidak dibatasi sehingga bisa dipakai untuk spam akun.

**Perbaikan:** `backend/app/Providers/AppServiceProvider.php` mendefinisikan limiter:
- login: 10/menit per akun (hash email) + 60/menit per IP;
- register: 10/menit per IP.
Route memakai `throttle:login` dan `throttle:register`.

**Verifikasi:** 10 percobaan login untuk satu email menghasilkan 422/401, percobaan ke-11 menghasilkan **429**. Limiter per akun tidak mengunci akun lain.

### SEC-10 — Logout tidak mencabut token server-side

**Fitur:** logout BFF.

**Mengapa tidak aman:** cookie dihapus, tetapi bearer token tetap valid sampai 30 hari. Jika token pernah tersalin (misalnya lewat XSS atau perangkat bersama), logout tidak benar-benar mengakhiri sesi.

**Perbaikan:** `DELETE /api/auth` sekarang memanggil `POST /api/auth/logout` di backend dengan token tersebut sebelum menghapus cookie. Token akses dicabut; jika backend tidak tersedia, cookie tetap dihapus.

**Verifikasi:** setelah logout, token lama dipakai ke `GET /api/auth/me` backend → **401**; BFF tanpa cookie → **401**. Uji browser: `logout=200 revokedTokenStatus=401 bffMeStatus=401`.

### SEC-11 — Password admin/demo di-hardcode

**Fitur:** `AdminUserSeeder`.

**Mengapa tidak aman:** seeder membuat akun admin dengan `password123`. Jika seeder dijalankan di production, akun admin memiliki password yang diketahui publik.

**Perbaikan:** seeder memakai `ADMIN_SEED_PASSWORD`. Di production, jika variabel tidak diisi, seeder berhenti dan tidak membuat akun default. Akun demo hanya dibuat di lingkungan non-production. `firstOrCreate` mencegah reset password akun yang sudah ada.

**Verifikasi:** full test suite tetap lulus; `ADMIN_SEED_PASSWORD` terdokumentasi di `.env.example`. **Catatan:** akun admin lokal yang sudah ada masih memakai password lama; ganti sebelum deployment.

### SEC-12 — Image optimizer menerima host remote apa pun

**Fitur:** `next.config.ts` (`images.remotePatterns`).

**Mengapa tidak aman:** pola `https://**` membuat `/_next/image?url=...` dapat dipakai untuk meminta server mengambil URL HTTPS sembarang, memperluas permukaan SSRF/resource abuse.

**Perbaikan:** `remotePatterns` dikosongkan karena UI tidak memakai `next/image` untuk URL remote. Optimizer tidak lagi menerima host luar.

**Verifikasi:** `npm run build` lulus; tidak ada penggunaan `next/image` untuk remote di `app/`/`src/`.

## Risiko residual dan keputusan deployment

Temuan berikut **tidak** dapat diselesaikan hanya dengan mengubah kode aplikasi, atau sengaja dipertahankan karena merupakan fitur demo:

1. **Secret Google di `.env`** — `.env` tidak dilacak git, tetapi berisi client secret nyata. Rotasi secret di Google Cloud Console dan pembatasan authorized redirect URI `http://localhost:3000/api/auth/google` harus dilakukan oleh pemilik proyek. Jangan menyalin secret ke laporan/commit.
2. **Password admin lokal** — akun `admin@culturebridge.test` yang sudah ada masih memakai `password123`. Ganti password sebelum demo/deployment, atau jalankan seeder dengan `ADMIN_SEED_PASSWORD` yang kuat.
3. **Database lokal** — MySQL `root` tanpa password adalah konfigurasi pengembangan. Production harus memakai user database khusus, password kuat, dan jaringan terbatas.
4. **HTTPS dan cookie** — production harus memakai HTTPS, `APP_ENV=production`, `APP_DEBUG=false`, cookie `Secure`, serta HSTS. Kode sudah mengirim HSTS hanya saat URL aplikasi HTTPS.
5. **Verifikasi email dan kebijakan password** — registrasi belum mewajibkan verifikasi email; password hanya minimal 8 karakter. Ini hardening yang membutuhkan keputusan produk.
6. **Umur token** — token bearer berlaku 30 hari dan tidak dirotasi otomatis. Logout sekarang mencabut token, tetapi rotasi/expiry lebih pendek disarankan untuk production.
7. **Enkripsi sesi deployment** — template `.env.example` dan `.env` lokal kini memakai `SESSION_ENCRYPT=true`, tetapi `.env` deployment yang sudah ada harus diset eksplisit. Production juga harus memakai HTTPS dan cookie `Secure`.
8. **Password-reset `mailer` disclosure — sudah ditutup setelah audit.** `AuthController::forgotPassword` kini mengembalikan pesan generik tanpa nama mailer; `PasswordResetTest` memastikan path `data.mailer` tidak ada, dan halaman `/forgot-password` menampilkan pesan generik. Tidak ada pekerjaan kode lanjutan untuk butir ini.
9. **Demo Culture Mission** — `/scenarios/1?demo=1` sengaja menampilkan feedback untuk pengunjung. Karena skenario 1 juga dipakai di Journey 1, pengguna yang login dapat melihat feedback lewat URL demo. Ini risiko integritas konten, bukan bypass autentikasi. Rekomendasi: buat salinan skenario demo terpisah yang tidak menjadi bagian journey bernilai XP.
10. **`X-Powered-By` pada route 404 yang tidak cocok** — header sudah dihapus global lewat `public/index.php`; route 404 yang tidak melewati grup API tetap tidak memiliki CSP/header API, tetapi hanya mengembalikan pesan generik tanpa stack trace.
11. **CSP memakai `'unsafe-inline'`** — diperlukan oleh inline script Next.js saat ini. CSP tetap menutup framing, object, base-uri, dan form-action, tetapi nonce-based CSP adalah hardening berikutnya.
12. **Batas body BFF** — `Content-Length` dan ukuran body dicek, tetapi body chunked yang sangat besar masih dibaca oleh runtime sebelum ditolak. Reverse proxy juga harus memasang batas body.

## Bukti verifikasi

| Pemeriksaan | Hasil |
|---|---|
| Backend test suite | **223 tests / 2,100 assertions passed** |
| Pint | clean |
| `npx tsc --noEmit` | clean |
| ESLint | clean |
| `npm run build` | sukses |
| `composer audit` | tidak ada advisory |
| `npm audit --omit=dev` | 0 vulnerability |
| Security browser checks | **10/10** (open redirect, CSRF Origin, body limit, admin traversal, header HTML, valid redirect) |
| Logout/revocation check | **200 / 401 / 401** |
| Admin CSP smoke | **5/5** halaman admin, 0 CSP error |
| Responsive/theme regression | **44/44** (ID 390/768/1024/1280/1440, dark 390, EN 1440) |
| API manual | 401 tanpa trace; CORS tanpa wildcard; 403 bypass practice; field `tokens` hilang; throttle ke-11 = 429 |

Regression test baru:
- `backend/tests/Feature/SecurityHardeningTest.php` (4 tests)
- `backend/tests/Feature/PracticeTest.php` (2 tests baru untuk bukti latihan dan kebocoran token)

## Catatan

- Tidak ada commit atau push yang dilakukan.
- Perubahan ini tidak mengubah kontrak konten pembelajaran, lokalisasi ID/EN, atau alur XP/progress yang sudah ada selain menutup bypass dan kebocoran yang dijelaskan di atas.
- Pengujian browser memakai Chrome lokal dan server pengembangan `localhost:3000`/`localhost:8000`; ini bukan pengujian beban atau sertifikasi keamanan production.
