# Menjalankan CultureBridge dengan Docker

Setup Docker di repository ini menjalankan seluruh aplikasi dalam tiga container:

| Container | Isi | Akses |
|---|---|---|
| `frontend` | Next.js (production, standalone) | hanya `127.0.0.1:APP_PORT` (default `3000`), diakses lewat reverse proxy |
| `backend` | Laravel API + Apache + PHP 8.3 | internal saja, opsional `127.0.0.1:8000` untuk debug |
| `mysql` | MySQL 8.0 | internal saja, data di volume `mysql_data` |

Frontend menjadi satu-satunya pintu masuk dari reverse proxy (Nginx/Caddy). Browser memanggil API lewat proxy same-origin `/api-backend/*` di server Next.js (`frontend/next.config.ts` mem-*rewrite* ke `API_INTERNAL_URL`), lalu Next.js meneruskannya ke container `backend`. Dengan begitu tidak perlu mengatur IP server di environment, tidak perlu CORS tambahan, dan Nginx cukup meneruskan semua path ke `127.0.0.1:3000`.

## 1. Jalankan di server

Prasyarat di server: **Docker Engine** dan **Docker Compose plugin** (perintah `docker compose`).

```bash
git clone https://github.com/Sayayyan/IDN.git
cd IDN
docker compose up -d --build
```

Atau kalau repository sudah ada di server, cukup:

```bash
git pull
docker compose up -d --build
```

Saat pertama kali start, container backend otomatis:

1. Menunggu MySQL siap.
2. Membuat `APP_KEY` acak dan menyimpannya di volume `backend_storage` (tidak berubah saat restart).
3. Menjalankan migrasi database.
4. Mengisi konten dan akun awal (seeding).

Karena port frontend hanya di-bind ke `127.0.0.1`, akses dari luar harus lewat reverse proxy (lihat contoh Nginx di bagian 3) atau SSH tunnel untuk pengecekan lokal:

```bash
ssh -L 3000:127.0.0.1:3000 user@IP-SERVER
# lalu buka http://localhost:3000 di laptop
```

Cek status container:

```bash
docker compose ps
```

Ketiganya harus berstatus `Up` / `healthy`.

## 2. Akun awal

Dibuat otomatis saat seeding pertama kali:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@culturebridge.test` | dari `ADMIN_SEED_PASSWORD` (wajib di production) |
| Pengguna demo | `demo@culturebridge.test` | dari `DEMO_ACCOUNT_PASSWORD` (hanya jika `SEED_DEMO_ACCOUNTS=true`) |
| Pengguna baru | `sofian@culturebridge.test` | dari `DEMO_ACCOUNT_PASSWORD` (hanya jika `SEED_DEMO_ACCOUNTS=true`) |

> **Penting:** buat file `.env` di root project sebelum start pertama kali. Untuk VPS production salin dari `.env.production.example`: isi `ADMIN_SEED_PASSWORD`, `DB_PASSWORD`, `DB_ROOT_PASSWORD`, `APP_URL`, `NEXT_PUBLIC_APP_URL`, dan biarkan `SEED_DEMO_ACCOUNTS=false`. Seeder production tidak membuat admin jika `ADMIN_SEED_PASSWORD` kosong. Jika database sudah terisi, mengubah environment tidak otomatis mengganti password akun yang sudah dibuat.

## 3. Konfigurasi (opsional)

Untuk VPS production, salin template production lalu isi semua placeholder `DOMAIN_ANDA` dan variabel wajib:

```bash
cp .env.production.example .env
```

Untuk kebutuhan pengembangan Docker lokal, bisa memakai `.env.docker.example`. Variabel yang paling sering diubah:

| Variabel | Default | Keterangan |
|---|---|---|
| `APP_PORT` | `3000` | Port frontend di `127.0.0.1` (tidak terbuka ke publik). Reverse proxy di host meneruskan domain ke `127.0.0.1:APP_PORT`. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | URL publik yang dibuka browser. Ganti ke `https://domain-anda`. |
| `APP_URL` | `http://localhost:8000` | URL backend (sebaiknya sama dengan `https://domain-anda` di production). |
| `COOKIE_SECURE` | `false` di backend, otomatis di frontend | Flag `Secure` pada cookie. Set `true` untuk HTTPS production. |
| `DB_PASSWORD`, `DB_ROOT_PASSWORD` | ada default | Password MySQL internal; **wajib diganti** di production. |
| `ADMIN_SEED_PASSWORD` | kosong | Password admin saat seeding pertama (wajib diisi di production). |
| `SEED_DEMO_ACCOUNTS` | `false` | Set `true` bila ingin akun demo dibuat (butuh `DEMO_ACCOUNT_PASSWORD`). |
| `DEMO_ACCOUNT_PASSWORD` | kosong | Password akun demo. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | kosong | Untuk login Google (opsional). |
| `MAIL_*` | `log` | Untuk email reset password (opsional). |

> `NEXT_PUBLIC_*` dibaca saat **build** frontend. Setelah mengubah `NEXT_PUBLIC_APP_URL` (misalnya dari `http://localhost:3000` ke `http://IP-SERVER:3000` atau `https://domain`), jalankan ulang dengan `docker compose up -d --build`.

### Contoh: akses lokal lewat SSH tunnel

```env
APP_PORT=3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```bash
ssh -L 3000:127.0.0.1:3000 user@IP-SERVER
```

### Domain + HTTPS di VPS Ubuntu (Nginx host + Certbot)

Jalankan container di belakang Nginx host yang meneruskan domain ke `127.0.0.1:3000`, lalu isi `.env` dari `.env.production.example` (ganti `DOMAIN_ANDA`, set `COOKIE_SECURE=true`). Konfigurasi Nginx siap pakai tersedia di [`deploy/nginx/culturebridge.conf`](../deploy/nginx/culturebridge.conf): sudah berisi `proxy_pass` ke frontend, blok `/storage/` ke backend, header WebSocket, `X-Forwarded-*`, dan `client_max_body_size 20M`. `/api-backend/*` sudah di-*rewrite* oleh Next.js ke backend, jadi tidak perlu blok khusus untuk API.

```bash
sudo cp deploy/nginx/culturebridge.conf /etc/nginx/sites-available/culturebridge.conf
sudo nano /etc/nginx/sites-available/culturebridge.conf   # ganti DOMAIN_ANDA
sudo ln -s /etc/nginx/sites-available/culturebridge.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d DOMAIN_ANDA -d www.DOMAIN_ANDA
```

Jika memakai login Google, tambahkan juga `https://DOMAIN_ANDA/api/auth/google` di **Authorized redirect URIs** Google Cloud Console dan isi `GOOGLE_REDIRECT_URI` dengan URL tersebut. Laravel sudah mengaktifkan `trustProxies(at: '*')` di `backend/bootstrap/app.php` agar header `X-Forwarded-Proto`/`X-Forwarded-For` dari Nginx dibaca benar.

Setelah mengubah `.env`, jalankan:

```bash
docker compose up -d --build
```

## 4. Update aplikasi

```bash
git pull
docker compose up -d --build
```

Container backend menjalankan migrasi baru otomatis saat start dan membangun ulang cache config. Data di volume tetap aman. Frontend dibangun ulang sehingga perubahan kode dan environment ikut terpakai.

## 5. Perintah berguna

```bash
# Lihat status dan healthcheck
docker compose ps

# Lihat log
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql

# Masuk ke container backend (menjalankan artisan)
docker compose exec backend php artisan migrate --force
docker compose exec backend php artisan about

# Uji API backend dari server (hanya bind ke 127.0.0.1)
curl http://127.0.0.1:8000/api/countries

# Stop tanpa menghapus data
docker compose down

# Stop dan hapus database + storage (HATI-HATI: semua data hilang)
docker compose down -v
```

## Catatan dan troubleshooting

- **Ganti password database setelah volume terbentuk**: MySQL hanya membaca `MYSQL_PASSWORD`/`MYSQL_ROOT_PASSWORD` saat volume pertama kali dibuat. Jika password diubah setelah itu, reset volume dengan `docker compose down -v` (data hilang) atau ubah user MySQL langsung di dalam container.
- **Login gagal / cookie tidak tersimpan saat diakses via HTTP**: pastikan `NEXT_PUBLIC_APP_URL` memakai `http://` (bukan `https://`) dan rebuild frontend. Untuk HTTPS, gunakan `https://` dan `COOKIE_SECURE=true`.
- **Environment berubah tapi tidak berpengaruh**: `NEXT_PUBLIC_*` butuh rebuild (`docker compose up -d --build`), bukan hanya restart.
- **Seeding tidak jalan ulang**: seeding hanya dilakukan sekali per volume (ditandai file `storage/app/.seeded`). Untuk mengisi ulang konten, jalankan `docker compose exec backend php artisan db:seed --force`. Untuk mulai dari database kosong, `docker compose down -v` lalu start ulang.
- **APP_KEY**: biarkan `APP_KEY` kosong di `.env`; container membuat dan menyimpannya di volume `backend_storage`. Jangan hapus volume itu sembarangan karena menghapusnya juga menghapus `APP_KEY` dan semua sesi/token login lama menjadi tidak valid.
- **Port 8000 di host**: backend hanya di-bind ke `127.0.0.1:8000` untuk pengecekan lokal server. Ubah `BACKEND_PORT` di `.env` bila bentrok, atau hapus baris `ports` backend di `docker-compose.yml` bila tidak ingin diekspos sama sekali.
- **Email reset password**: default `MAIL_MAILER=log`, jadi email tidak terkirim tetapi tautannya tercatat di `docker compose logs backend`. Isi konfigurasi SMTP untuk pengiriman sungguhan.
