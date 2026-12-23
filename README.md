# Sentra Mobile

Aplikasi Android untuk memantau perangkat IoT Sentra, mengendalikan aktuator, dan menerima **notifikasi peringatan kebakaran serta gempa** dari backend `sentra-api`. Dibangun dengan React Native, Expo SDK 58, Expo Router, dan TypeScript.

Target penggunaan saat ini adalah demo UAS di perangkat Android 14; aplikasi tidak dipublikasikan ke toko aplikasi.

## Fitur

- Masuk dan daftar akun yang sama dengan dashboard web `sentra-web` (token disimpan di SecureStore, profil di-cache di perangkat).
- Beranda: ringkasan jumlah perangkat online/offline, zona, daftar perangkat, dan banner peringatan aktif.
- Asisten: percakapan teks dengan agen AI untuk menanyakan kondisi perangkat dan mengusulkan perintah aktuator, dilengkapi riwayat percakapan serta konfirmasi eksplisit sebelum perintah dikirim.
- Detail perangkat: status koneksi, nilai channel terbaru, grafik sparkline telemetri, kontrol aktuator, dan riwayat perintah.
  - Sakelar relay (`relay.set`) untuk channel relay/aktuator.
  - Tombol tekan (`button.press`) untuk channel button/event.
  - Pilihan status (`status.set`) untuk channel status yang dapat diubah.
  - Reset alarm (`alarm.reset`) dengan dialog konfirmasi.
- Pusat Peringatan: izin notifikasi, peringatan aktif, riwayat (maksimal 60 entri), periksa manual, dan uji notifikasi kebakaran/gempa.
- Pengaturan: preferensi notifikasi kebakaran, gempa, pemindaian latar belakang, suara, alamat server API, informasi akun, dan keluar.
- Tema gelap **Deep Space IoT** yang mengikuti token desain di `../sentra-web/PROJECT.md`, dengan logo dari `../sentra-web/public/favicon.svg`.

## Kebutuhan

- Node.js 20 atau lebih baru dan npm.
- Untuk demo: perangkat Android (target Android 14) dengan **Expo Go** SDK 58 dari Play Store.
- Backend `sentra-api` yang dapat dijangkau dari perangkat, misalnya URL sandbox HTTPS di `.env.example` atau server lokal satu jaringan.

## Menjalankan

```bash
npm install
copy .env.example .env
npm run typecheck
npm start
```

Pindai QR yang muncul dengan Expo Go di perangkat Android. Pastikan komputer dan perangkat berada di jaringan yang sama. Bila jaringan berbeda, gunakan hotspot dari komputer atau metode tunnel yang tersedia di Expo CLI.

### Variabel lingkungan

| Variabel | Keterangan |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | URL backend Sentra, mis. `https://host/api`. Bila hanya mengisi origin, akhiran `/api` ditambahkan otomatis. Nilai juga dapat diubah dari layar **Server API** di aplikasi dan disimpan di perangkat. |

Salin dari `.env.example`. File `.env` tidak di-commit (lihat `.gitignore`); jangan menaruh rahasia lain di variabel `EXPO_PUBLIC_*` karena ikut terbundel ke aplikasi.

### Script

| Perintah | Fungsi |
| --- | --- |
| `npm start` | Menjalankan Metro/Expo dev server. |
| `npm run android` | Membuka aplikasi di emulator/perangkat Android yang terhubung. |
| `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`). |
| `npm run lint` | Menjalankan Expo lint (konfigurasi ESLint belum dipasang di proyek ini). |
| `npm run web` | Menjalankan versi web untuk pengembangan cepat. |

## Alur demo singkat

1. Buka aplikasi, isi **Nama pengguna** dan **Kata sandi** akun `sentra-web`. Bila alamat server belum diatur atau perlu diganti, buka **Ubah server / Server API**.
2. Setelah masuk, beranda menampilkan perangkat dan status online/offline serta menyegarkan data tiap 10 detik.
3. Buka tab **Peringatan**, berikan **Izin notifikasi**, lalu tekan **Uji kebakaran** atau **Uji gempa** untuk memastikan notifikasi lokal tampil di panel notifikasi Android.
4. Buka kartu perangkat untuk melihat channel dan mengirim perintah kontrol. Perintah dikirim ke API; status perangkat dapat tertunda sampai perangkat mengonfirmasi.
5. Aktifkan mode pesawat/putuskan perangkat untuk mencoba penanganan error, atau ubah alamat server untuk menguji validasi URL.

## Cara kerja peringatan

Sumber kebenaran deteksi berada di `src/helpers/alerts.ts` dan mengikuti perilaku firmware/API:

- **Kebakaran**: channel `status_api` bernilai `bahaya` (atau nilai aktif sejenis), atau suhu sensor `>= 50 °C` dengan catatan berumur maksimal 60 detik. Peringatan aktif disamakan per perangkat agar tidak berulang.
- **Gempa**: bila perangkat memiliki `status_gempa`, nilai `getar` dengan `reported_at` masih segar (35 detik di aplikasi; backend memakai 30 detik) menjadi sumber kebenaran. Event `getaran_gempa` hanya dipakai pada perangkat yang tidak memiliki `status_gempa`.

Pemantauan berjalan di dua lapisan:

| Lapisan | Aktivitas | Frekuensi |
| --- | --- | --- |
| Foreground | Polling API saat aplikasi terbuka dan pengguna sudah masuk | 15 detik, plus saat aplikasi kembali aktif |
| Background | Tugas WorkManager `sentra-background-alert-scan` lewat `expo-background-task` | Minimum 15 menit, tidak eksak, dapat ditunda kebijakan baterai Android; berhenti jika aplikasi dihentikan paksa oleh pengguna |

Notifikasi lokal memakai channel Android:

- `sentra-alerts`: suara default dan getaran, importance maksimum.
- `sentra-alerts-silent`: tanpa suara, importance tinggi.
- Perubahan preferensi **Suara notifikasi** memilih channel yang sesuai saat notifikasi dijadwalkan.

### Batasan yang perlu diketahui

- **Remote push** (notifikasi yang dikirim server saat aplikasi tertutup sepenuhnya) tidak tersedia di Expo Go Android sejak SDK 53. Untuk itu diperlukan development build dan endpoint pendaftaran token push di backend; `sentra-api` saat ini belum menyediakan endpoint tersebut. Karena itu aplikasi ini memakai notifikasi lokal yang dipicu polling foreground dan tugas latar belakang WorkManager.
- Fitur **Asisten** membutuhkan layanan AI beserta kunci NVIDIA yang dikonfigurasi di `sentra-api`; tanpa itu server membalas status 503 dan pesan error ditampilkan di layar Asisten.
- Interval WorkManager bersifat minimum dan tidak tepat waktu; Android dapat menunda eksekusi untuk menghemat baterai. Untuk demo di kelas, tunjukkan notifikasi melalui uji lokal atau saat aplikasi terbuka.
- Di Expo Go, notifikasi lokal tetap dapat digunakan. Beberapa perilaku channel/suara dapat berbeda di development build.
- Status online/offline dan data sensor bergantung pada koneksi perangkat ke backend; aplikasi tidak terhubung langsung ke perangkat.

## Struktur proyek

```text
src/
  app/                  Rute Expo Router
    _layout.tsx         Tema gelap, provider sesi & peringatan, splash
    (auth)/             Masuk, daftar, pengaturan server
    (tabs)/             Beranda, Asisten, Peringatan, Pengaturan
    device/[deviceId].tsx  Detail perangkat & kontrol
    +not-found.tsx
  components/           Komponen tampilan (DeviceCard, ChannelTile, dsb.)
    ui/                 Komponen dasar (Screen, Button, Banner, dsb.)
  config/env.ts         Pembacaan EXPO_PUBLIC_API_URL
  constants/theme.ts    Token warna, radius, font, bayangan Deep Space IoT
  helpers/              Format, label, deteksi alert, error API, clipboard
  hooks/                useAuth, useAlerts, useAsyncData
  lib/                  HTTP client, token SecureStore, URL server, cache, alert store
  notifications/        Setup channel/izin, snapshot, engine, background task
  providers/            AuthProvider dan AlertProvider
  services/             Pemanggil endpoint auth, device, channel, zone
assets/images/          Ikon aplikasi, adaptive icon, splash, ikon notifikasi
```

## Desain & aset

- Token warna, spacing, radius, font, dan shadow: `src/constants/theme.ts` (mengacu pada `../sentra-web/PROJECT.md`).
- Logo: artwork `../sentra-web/public/favicon.svg` ditanam di `src/components/SentraLogo.tsx`.
- Ikon/splash: dibuat dari artwork yang sama dengan latar gradien gelap Deep Space IoT; splash memakai latar `#070d18`.

## Keamanan

- Token akses disimpan di `expo-secure-store` (Android Keystore), bukan AsyncStorage.
- Penanganan 401 menghapus sesi dan menghentikan tugas latar belakang.
- Nilai rahasia `.env.local` milik proyek web/API tidak pernah dibaca atau disalin ke proyek mobile.
- Aplikasi tidak menyimpan kredensial pengguna di kode maupun git.
