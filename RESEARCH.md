# RESEARCH.md — Catatan Riset Sentra Mobile

Dokumen ini mencatat temuan lintas sumber (dokumentasi Expo, kode `sentra-api`, `sentra-web`, dan firmware) yang menjadi dasar keputusan implementasi. Setiap entri memuat tanggal, target/komponen, deskripsi, langkah reproduksi, dampak, tingkat keparahan, dan status.

---

## 2026-12-23 — Remote push Android tidak tersedia di Expo Go (SDK 53+)

- **Target/komponen:** Expo Go Android, `expo-notifications`, SDK 58.
- **Deskripsi:** Dokumentasi Expo menyatakan notifikasi remote/push Android tidak didukung lagi di Expo Go sejak SDK 53; diperlukan development build. Notifikasi lokal tetap tersedia di Expo Go.
- **Langkah reproduksi:** Menelusuri dokumentasi `expo-notifications` via Exa (web search) mengenai Expo Go Android dan push notification; memeriksa batasan SDK proyek (`expo ~58.1.5`).
- **Dampak:** Fitur notifikasi kebakaran/gempa untuk demo tidak dapat mengandalkan remote push dari server. Implementasi memakai notifikasi lokal yang dipicu polling foreground dan background task.
- **Tingkat keparahan:** Tinggi (membatasi arsitektur demo).
- **Status:** Diterima sebagai batasan; remote push ditunda sampai development build dan endpoint token backend tersedia.

## 2026-12-23 — Interval minimum `expo-background-task` di Android

- **Target/komponen:** `expo-background-task` / WorkManager Android.
- **Deskripsi:** Tugas latar belakang didaftarkan lewat WorkManager dengan `minimumInterval` menit; eksekusi tidak eksak (minimum 15 menit) dan dapat ditunda kebijakan baterai. Aplikasi yang dihentikan paksa pengguna tidak menjalankan tugas.
- **Langkah reproduksi:** Menelusuri dokumentasi `expo-background-task` via Exa dan memeriksa tipe/signature plugin di `node_modules/expo-background-task`.
- **Dampak:** Peringatan saat aplikasi tertutup tidak dapat dijamin real-time; UI dan README menjelaskan batasan ini dan menyediakan interval foreground 15 detik.
- **Tingkat keparahan:** Sedang.
- **Status:** Terdokumentasi di UI Pengaturan/Peringatan dan README.

## 2026-12-23 — Sumber alert kebakaran dan gempa

- **Target/komponen:** Firmware ESP32, `sentra-api` (`src/queries/device-state.ts`), helper `src/helpers/alerts.ts`.
- **Deskripsi:**
  - Firmware/API memakai channel `status_api` dengan nilai `aman`/`bahaya`; alarm suhu lokal aktif >= 50 °C dan padam <= 48 °C.
  - Backend menganggap gempa aktif hanya bila `status_gempa = getar` dan `reported_at >= now() - 30 seconds`, lalu meneruskan flag `gempa: true` ke `dev_rumah`.
  - Channel `getaran_gempa` adalah event boolean; untuk perangkat yang memiliki `status_gempa`, channel status menjadi sumber kebenaran.
- **Langkah reproduksi:** Membaca `sentra-api/src/queries/device-state.ts` dan dokumentasi firmware; membandingkan dengan tipe channel di `sentra-web`; menulis detektor di `src/helpers/alerts.ts` (freshness gempa 35 detik, suhu 60 detik) dan memverifikasi via TypeScript.
- **Dampak:** Peringatan tidak mudah hilang karena satu sampel event lama, dan tidak berulang untuk kondisi darurat yang sama (deduplikasi per perangkat + jenis).
- **Tingkat keparahan:** Tinggi (salah deteksi = notifikasi palsu/hilang).
- **Status:** Diimplementasikan.

## 2026-12-23 — `Tabs` dari `expo-router` deprecated di SDK 58

- **Target/komponen:** `expo-router` SDK 58, layout tab.
- **Deskripsi:** Import `Tabs` dari `expo-router` menampilkan peringatan deprecated; implementasi tersedia di `expo-router/js-tabs`. `Tabs` menggunakan `react-native-bottom-tabs`/layout baru dengan tipe `tabBarIcon` yang menerima `color: ColorValue`.
- **Langkah reproduksi:** Memeriksa `node_modules/expo-router/build/layouts/Tabs.d.ts` dan hasil `tsc --noEmit` pada `src/app/(tabs)/_layout.tsx`.
- **Dampak:** Layout tab memakai `import { Tabs } from 'expo-router/js-tabs'`; ikon tab menormalkan `color` ke string atau warna muted.
- **Tingkat keparahan:** Rendah.
- **Status:** Diperbaiki dan lolos typecheck.

## 2026-12-23 — Backend sandbox dapat dijangkau

- **Target/komponen:** `sentra-api` sandbox InstaBox.
- **Deskripsi:** `GET https://3000-agre3uons6zntgmmkdlwuf77u4.instabox.tech/health` mengembalikan HTTP 200 `{"title":"OK","message":"Server berjalan."}`.
- **Langkah reproduksi:** `Invoke-WebRequest -Uri 'https://.../health' -UseBasicParsing` dari mesin pengembangan pada 2026-12-23.
- **Dampak:** URL sandbox dipakai sebagai nilai default `.env` lokal dan `.env.example`; pengguna tetap dapat mengganti alamat di layar Server API.
- **Tingkat keparahan:** Informasi.
- **Status:** Terverifikasi saat sesi; ketersediaan sandbox dapat berubah.

## 2026-12-23 — Token desain Deep Space IoT

- **Target/komponen:** `sentra-web/PROJECT.md`, `sentra-web/public/favicon.svg`, `src/constants/theme.ts`.
- **Deskripsi:** Palet gelap (latar `#070d18`, panel `#101c31`, aksen cyan `#67e8f9`/`#38bdf8`, danger `#fb7185`, warning `#fbbf24`, success `#34d399`), radius, spacing, dan font Android (`sans-serif`, `sans-serif-medium`, `monospace`) dipakai agar konsisten dengan web.
- **Langkah reproduksi:** Membaca `sentra-web/PROJECT.md` dan `favicon.svg`; memeriksa ketersediaan nama ikon Ionicons di paket terpasang.
- **Dampak:** Identitas visual mobile seragam dengan web; ikon aplikasi dan splash dibuat dari artwork logo yang sama.
- **Tingkat keparahan:** Informasi.
- **Status:** Diimplementasikan.

## 2026-12-23 — Verifikasi bundel Android

- **Target/komponen:** Expo export Android.
- **Deskripsi:** `npx tsc --noEmit` selesai tanpa error dan `npx expo export --platform android` berhasil menghasilkan bundel Hermes (1625 modul) beserta 46 aset.
- **Langkah reproduksi:** Menjalankan kedua perintah di `sentra-mobile`.
- **Dampak:** Seluruh rute dan import dapat di-resolve untuk Android; belum diuji di perangkat fisik.
- **Tingkat keparahan:** Informasi.
- **Status:** Terverifikasi sebagian (belum uji runtime perangkat/Expo Go).
