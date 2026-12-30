# Menjalankan CultureBridge dengan Docker

Setup Docker di repository ini menjalankan seluruh aplikasi dalam tiga container:

| Container | Isi | Akses |
|---|---|---|
| `frontend` | Next.js (production, standalone) | publik di port `APP_PORT` (default `3000`) |
| `backend` | Laravel API + Apache + PHP 8.3 | internal saja, opsional `127.0.0.1:8000` untuk debug |
| `mysql` | MySQL 8.0 | internal saja, data di volume `mysql_data` |

Frontend menjadi satu-satunya pintu masuk publik. Browser memanggil API lewat proxy same-origin `/api-backend/*` di server Next.js, lalu Next.js meneruskannya ke container `backend`. Dengan begitu tidak perlu mengatur IP server di environment dan tidak perlu CORS tambahan.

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

Buka **http://IP-SERVER:3000** di browser.

Cek status container:

```bash
docker compose ps
```

Ketiganya harus berstatus `Up` / `healthy`.

## 2. Akun awal

Dibuat otomatis saat seeding pertama kali:

| Role | Email | Password default |
|---|---|---|
| Admin | `admin@culturebridge.test` | `password123` (dari `ADMIN_SEED_PASSWORD`) |
| Pengguna demo | `demo@culturebridge.test` | `password123` (dari `DEMO_ACCOUNT_PASSWORD`) |
| Pengguna baru | `sofian@culturebridge.test` | `password123` (dari `DEMO_ACCOUNT_PASSWORD`) |

> **Penting:** ganti password default sebelum server dibuka ke publik. Buat file `.env` di root project (salin dari `.env.docker.example`), isi `ADMIN_SEED_PASSWORD` dan `DEMO_ACCOUNT_PASSWORD`, lalu jalankan `docker compose down -v && docker compose up -d --build` **sebelum ada data penting**. Mengubah environment setelah database terisi tidak otomatis mengganti password akun yang sudah dibuat.

## 3. Konfigurasi (opsional)

Semua variabel sudah punya nilai default di `docker-compose.yml`, jadi Docker bisa langsung jalan tanpa `.env`. Untuk mengubahnya:

```bash
cp .env.docker.example .env
```

Variabel yang paling sering diubah:

| Variabel | Default | Keterangan |
|---|---|---|
| `APP_PORT` | `3000` | Port publik frontend. Bisa diisi `80` jika port 80 kosong. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | URL publik yang dibuka browser. Ganti ke `http://IP-SERVER:3000` atau `https://domain-anda`. |
| `COOKIE_SECURE` | kosong (otomatis) | Flag `Secure` pada cookie login. Otomatis `true` jika `NEXT_PUBLIC_APP_URL` berawalan `https://`. |
| `DB_PASSWORD`, `DB_ROOT_PASSWORD` | ada default | Password MySQL internal. |
| `ADMIN_SEED_PASSWORD` | `password123` | Password admin saat seeding pertama. |
| `SEED_DEMO_ACCOUNTS` | `true` | Set `false` bila tidak ingin akun demo dibuat. |
| `DEMO_ACCOUNT_PASSWORD` | `password123` | Password akun demo. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | kosong | Untuk login Google (opsional). |
| `MAIL_*` | `log` | Untuk email reset password (opsional). |

> `NEXT_PUBLIC_*` dibaca saat **build** frontend. Setelah mengubah `NEXT_PUBLIC_APP_URL` (misalnya dari `http://localhost:3000` ke `http://IP-SERVER:3000` atau `https://domain`), jalankan ulang dengan `docker compose up -d --build`.

### Contoh: akses lewat IP server di port 3000

```env
APP_PORT=3000
NEXT_PUBLIC_APP_URL=http://103.xx.xx.xx:3000
```

### Contoh: domain + HTTPS di reverse proxy (Nginx/Caddy)

Jalankan container di belakang reverse proxy yang meneruskan domain ke `127.0.0.1:3000`, lalu isi `.env`:

```env
APP_PORT=3000
NEXT_PUBLIC_APP_URL=https://culturebridge.example.com
COOKIE_SECURE=true
```

Contoh blok Nginx:

```nginx
server {
    listen 443 ssl;
    server_name culturebridge.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Jika memakai login Google, tambahkan juga `https://culturebridge.example.com/api/auth/google` di **Authorized redirect URIs** Google Cloud Console dan isi `GOOGLE_REDIRECT_URI` dengan URL tersebut.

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
