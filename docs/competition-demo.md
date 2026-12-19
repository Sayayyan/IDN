# CultureBridge — panduan demo kompetisi

## Persiapan

- Gunakan akun learner baru untuk menunjukkan kondisi awal yang jujur. Jangan mengisi XP, skor, completed_at, atau cap secara manual.
- Jalankan backend dan frontend sesuai README. Di Windows, PHP built-in server bukan multi-worker; ini lingkungan demo lokal, bukan konfigurasi deployment produksi.
- Terapkan migrasi tanpa menghapus database: `php artisan migrate --force` dari `backend/`.
- Pada katalog yang sudah memiliki materi Japan/Indonesia, `php artisan db:seed --class=MissionLearningLinksSeeder --force`, `php artisan db:seed --class=ComparisonContentSeeder --force`, dan `php artisan db:seed --class=PracticeSeeder --force` menambahkan tautan/konten yang diperlukan. Seeder comparison dan practice tidak menimpa perubahan Admin; seeder practice hanya mengisi pelajaran yang belum punya latihan. Jangan gunakan `migrate:fresh` pada database berisi progres.
- Comparison memiliki tiga topik latihan perkenalan pelajar. Ini konten belajar yang dapat diedit Admin, bukan dataset ilmiah atau klaim perilaku universal.

## Urutan presentasi

1. **Onboarding dan dashboard** — pilih tujuan dan minat sebenarnya. Tunjukkan alasan rekomendasi; katalog yang belum cocok dengan tujuan memakai fallback eksplorasi, bukan menyatakan kecocokan palsu.
2. **Pilih Culture Path aktif** — jelaskan satu budaya aktif dan progres budaya sebelumnya tetap tersimpan. Mulai dari materi wajib Japan.
3. **Bahan Belajar** — baca contoh situasi, ungkapan, dan konteks. Membuka halaman hanya memulai materi. Tekan **Tandai Selesai** untuk menyelesaikan secara eksplisit. Tunjukkan juga bahwa isi materi mengikuti bahasa antarmuka: ganti **ID/EN** di pojok kanan atas, lalu judul, ringkasan, judul bagian, dan isi materi ikut berubah — tanpa mencampur dua bahasa di satu halaman.
4. **Latihan** — jelaskan alur konteks → situasi/tugas → susun jawaban → periksa → alasan → catatan budaya → lanjut. Coba jawaban yang salah lebih dulu: yang muncul hanya "COBA LAGI" tanpa jawaban benar, XP, atau catatan budaya. Jawaban benar memberi alasan, catatan budaya, dan XP yang dicatat server; susun ulang latihan yang sudah selesai tidak menambah XP. Tunjukkan bahwa tahap selesai setelah semua latihan wajib benar (bukan tombol "tandai selesai"), lalu tombol utama berubah menjadi lanjut ke Culture Mission (perjalanan tanpa misi terbit menampilkan tautan kembali ke perjalanan).
5. **Culture Mission** — pilih respons tanpa melihat kategori atau jawaban terbaik sebelumnya. Tunjukkan feedback sesudah memilih, konteks budaya, dan tautan materi. Poin adalah aktivitas dalam aplikasi, bukan kompetensi ilmiah.
6. **Decision Map** — buka hasil dan tampilkan keputusan yang benar-benar tersimpan. Reload halaman. Riwayat dapat dibuka kembali dari halaman misi, tanpa membuat sistem histori baru.
7. **Final Challenge dan Review** — jawab sesuai pemahaman. Jika ada kesalahan, Review Center menautkan langkah belajar konkret. Attempt selesai yang lebih baik menggantikan sinyal lama; jangan sengaja mengubah database untuk membuat hasil.
8. **Passport** — tunjukkan progres yang sebenarnya. Cap baru didapat setelah Culture Path wajib benar-benar selesai; ulangi aktivitas tidak menggandakan XP/cap.
9. **Budaya kedua dan Comparison** — setelah aturan path mengizinkan budaya berikutnya, selesaikan materi Indonesia. Comparison terbuka setelah materi pada dua budaya selesai dan ada konten terbit. Bandingkan konteks, bukan menilai budaya mana lebih baik.
10. **Learning Mastery dan preferensi** — tunjukkan bukti/formula dan indikator tanpa bukti sebagai belum tersedia. Coba bahasa, tema, teks besar, kurangi gerakan, serta kontras tinggi di Profil.
11. **Admin CMS** — gunakan draft untuk menunjukkan authoring misi, materi, Latihan (buat/urutkan/terbitkan dan pratinjau seperti pelajar), Knowledge Check, dan comparison. Knowledge Checks opsional dan tidak menghasilkan XP atau menyelesaikan materi otomatis.
12. **Cross-Cultural Challenge** — bila dua Culture Path sudah selesai, buka `/cross-cultural` untuk menunjukkan tantangan pasangan budaya yang terbuka. Completion disimpan server, memberi XP (default 150), dan tampil di Passport; replay tidak memberi XP lagi. Jika waktu tidak cukup, jelaskan bahwa katalog terkunci sampai dua Culture Path selesai.

## Batasan yang perlu disampaikan

- Selesaikan seluruh perjalanan wajib bila ingin menunjukkan cap. Jika waktu presentasi terbatas, tunjukkan progres sebagian secara jujur; jangan menyebutnya sebagai cap selesai.
- Knowledge Checks tersedia sebagai tipe section Admin. Jika belum ada check pada materi yang dipilih, author sebagai draft lalu publikasikan setelah ditinjau; jangan mengklaim seluruh katalog sudah memilikinya.
- Latihan saat ini berisi 24 exercise terbit dari 27 baris seeder di empat journey terbit (3 baris unpublished dipertahankan). Tipe `situation_response`, `formality`, dan `translation` (Word Builder) sudah terisi; semuanya diturunkan dari katalog ungkapan sehingga tetap perlu review editor bahasa. Journey tanpa latihan tetap memiliki jalur legacy "tandai tahap selesai". Catatan budaya yang mengutip jawaban akan dilewati agar tidak membocorkan susunan.
- Decision Map memakai referensi konten authored, belum snapshot versi permanen. Perubahan/hapus konten Admin dapat memengaruhi transkrip lama.
- Materi default masih perlu review editorial/pakar budaya sebelum peluncuran publik. Tidak ada klaim validasi psikometrik, AI personalisasi, atau sertifikasi aksesibilitas.
- Google OAuth memerlukan URI callback dan kredensial Google Cloud yang sah; login email/password tidak bergantung padanya. Jangan menampilkan atau menyimpan secret di dokumentasi.
- Sumber pipeline konten (`build_module.py` dan `modulCultureBridge.docx`) serta skrip verifikasi lokalisasi lokal tidak tersedia di repo; konten hasil generate tetap ada di `database/data/module_content.json` dan katalog frontend.
- Explorer map bersifat opsional dan bebas dependensi: di halaman Jelajah, tombol **Peta/Daftar** (default tetap daftar kartu) menampilkan siluet dunia Natural Earth domain publik yang di-inline, tanpa pustaka peta maupun permintaan jaringan. Penanda hanya muncul dari koordinat negara yang diisi Admin, dan setiap budaya tetap muncul di daftar teks di bawah peta — termasuk budaya yang belum punya koordinat. Posisi penanda adalah perkiraan centroid negara, bukan klaim lokasi budaya; di layar kecil label penanda disembunyikan agar tidak bertumpuk. Tanpa koordinat yang diisi, peta menampilkan pesan jujur dan daftar tetap lengkap.

Semua progres, attempt, cap, serta XP dalam demo harus berasal dari aktivitas akun yang sebenarnya.
