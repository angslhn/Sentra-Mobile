# Changelog

Semua perubahan penting pada proyek Sentra Mobile dicatat di sini.
Format mengikuti Keep a Changelog dan versi mengikuti Semantic Versioning.

## [Belum Dirilis]

### Ditambahkan
- Aplikasi Android Sentra berbasis React Native + Expo SDK 58 + Expo Router + TypeScript.
- Alur autentikasi: masuk, daftar akun dengan kode recovery sekali tampil dan tombol salin, pemulihan sesi dari SecureStore, verifikasi `/auth/me` di latar, serta penanganan 401 yang mengakhiri sesi.
- Layar beranda dengan ringkasan statistik perangkat/zona, daftar perangkat, banner peringatan aktif, dan polling 10 detik.
- Tab Asisten di antara Beranda dan Peringatan: percakapan teks dengan agen AI, riwayat percakapan (pilih, hapus satu, hapus semua), indikator asisten berpikir, serta kartu aksi usulan dengan konfirmasi/batal sebelum perintah aktuator dikirim.
- Layar detail perangkat dengan channel, sparkline telemetri, kontrol `relay.set`, `button.press`, `status.set`, konfirmasi `alarm.reset`, dan daftar perintah terakhir.
- Pusat Peringatan: izin notifikasi, peringatan aktif, riwayat maksimal 60 entri, hapus riwayat nonaktif, periksa manual, serta uji notifikasi kebakaran dan gempa.
- Deteksi peringatan kebakaran (`status_api`, suhu >= 50 °C dengan data segar) dan gempa (`status_gempa` segar 30 detik mengikuti backend, fallback event `getaran_gempa`).
- Notifikasi lokal Android dengan channel bersuara dan senyap, plus tugas latar belakang WorkManager interval minimum 15 menit.
- Provider `AuthProvider` dan `AlertProvider`, client HTTP dengan timeout 20 detik, pengaturan alamat server API yang dapat diubah dari aplikasi, dan cache profil offline.
- Tema gelap Deep Space IoT, komponen UI dasar, logo Sentra dari `sentra-web`, ikon aplikasi/adaptive icon/monoklik/splash/ikon notifikasi, serta konfigurasi `app.json` bernama Sentra dengan package `id.sentra.mobile`.
- Dokumentasi `README.md`, `.env.example`, dan catatan riset `RESEARCH.md`.

### Diubah
- Konfigurasi template Expo diganti menjadi aplikasi Sentra: nama, slug, scheme, warna latar gelap, splash, plugin `expo-notifications`, dan package Android.
- `.gitignore` kini mengabaikan `.env` dan `.env.*` kecuali `.env.example`; script template `reset-project` dihapus dari `package.json` dan ditambah script `typecheck`.
- Lokasi proyek dipindahkan ke workspace `App/Sentra`; backend `sentra-api` dan web `sentra-web` menjadi repo terpisah.
- Script `android` dan `ios` di `package.json` disesuaikan menjadi `expo run:android` dan `expo run:ios` mengikuti hasil `expo prebuild` untuk kebutuhan build native lokal.

### Diperbaiki
- Jarak antarelemen pada wadah layar ditambahkan sehingga kartu, banner, header bagian, dan tombol tidak lagi saling menempel di Beranda, Peringatan, Pengaturan, serta detail perangkat.
- Daftar "Perintah terakhir" di detail perangkat kini menampilkan 10 baris lalu menggulir sisanya di dalam kartu agar halaman tidak memanjang.
- Teks waktu relatif pada daftar perintah tidak lagi tertutup scrollbar vertikal berkat padding kanan 3 px.
- Label kondisi peringatan di Pengaturan, Pusat Peringatan, dan pesan uji notifikasi kini memakai sebutan umum `status` alih-alih nama channel mentah `status_api`/`status_gempa`.

### Dihapus
- File template Expo/React Native yang tidak relevan (contoh layar bawaan, komponen tab web template, hook tema template, `global.css`, dan script `reset-project.js`).

### Keamanan
- Token akses disimpan di `expo-secure-store`; tidak ada kredensial atau nilai `.env.local` yang ditulis ke kode, log, maupun commit.
- `.env` lokal diabaikan git; `.env.example` hanya berisi alamat backend publik untuk demo.
