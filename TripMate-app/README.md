# TripMate — Stitch UI + Figma data layer

## Menjalankan aplikasi
1. Install Node.js versi 20 atau lebih baru.
2. Ekstrak ZIP dan buka folder `TripMate-Stitch-Merged` di terminal.
3. Jalankan `npm run dev`.
4. Buka `http://localhost:4173`.

Aplikasi ini memakai server Node.js bawaan, jadi tidak perlu `npm install` untuk melihat UI.

## Isi gabungan
- 31 halaman HTML Stitch beserta asetnya dipertahankan sebagai tampilan utama.
- Tautan antarhalaman internal diarahkan ke halaman Stitch yang sesuai.
- JavaScript interaksi yang sudah tertanam di halaman Stitch tetap dipertahankan.
- Lapisan data Supabase, konfigurasi proyek, migrasi SQL, fungsi server, dan tes dari proyek Figma dipindahkan ke `src/integrations/` dan `supabase/`.

## Batasan yang perlu diketahui
UI Stitch dan interaksi demo di halaman tetap berjalan. Lapisan Supabase dari proyek Figma sudah ikut dipindahkan, tetapi belum dihubungkan ke setiap tombol/form Stitch. Mengaktifkan login/database sungguhan masih memerlukan penyambungan handler UI ke `src/integrations/database.ts` dan penerapan migrasi SQL pada proyek Supabase. Karena itu, jangan menganggap autentikasi atau pembayaran demo sebagai transaksi sungguhan.

`src/integrations/figma-behaviors-reference.js` disertakan sebagai referensi fungsi dari Figma. Selektor DOM-nya mengacu pada markup Figma, sehingga tidak dimuat otomatis ke markup Stitch.
