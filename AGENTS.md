# AGENTS.md

Wedding planner privat untuk dua orang. Baca `docs/PRD.md` sebelum mengubah perilaku aplikasi. Status perbaikan ada di PRD bagian 3.

## Stack

- React 19 (JSX, bukan TypeScript), Vite 8, React Router 7
- Tailwind CSS **3.4** (jangan pakai sintaks v4)
- Supabase: Postgres, Auth, Realtime
- Recharts, lucide-react
- Deploy: Netlify (`public/_redirects`)

Tidak ada backend sendiri. Semua otorisasi ada di RLS Postgres. Apa pun di `src/` bisa dibaca publik.

Jangan memindahkan stack (Laravel, Next.js, TypeScript) atau menambah dependency tanpa diminta.

## Perintah

```bash
npm install
npm run dev       # server lokal
npm test
npm run lint
npm run build     # output: dist/
npm run preview
```

Test memakai `node --test` (tanpa dependency). Sebelum commit: `npm test && npm run lint && npm run build`.

## Struktur

```
src/
  pages/        layar per route
  components/   UI dipakai ulang (ui.jsx, Layout.jsx)
  hooks/        useCrudForm, useAction
  services/     db.js: satu-satunya tempat query Supabase
  lib/          fungsi murni (uang, progres, link, pencarian), wajib ada test
  context/      AuthProvider, DataProvider
supabase/
  migrations/   semua perubahan skema dan policy
tests/
```

## Konvensi

- Komponen `PascalCase.jsx`, hook `useX.js`, lainnya `camelCase.js`.
- Kolom database huruf kecil (`snake_case` untuk kolom baru). Jangan menulis fallback ganda seperti `islunas || isLunas`; perbaiki sumbernya.
- Uang disimpan sebagai angka bulat rupiah. Format hanya saat tampil, lewat satu fungsi di `lib/`.
- Teks UI dalam bahasa Indonesia.
- Komponen > 150 baris biasanya perlu dipecah.
- Jangan mendefinisikan komponen di dalam komponen.

## Wajib

- Tabel baru: RLS dan policy di migration yang sama.
- Validasi di form **dan** constraint database. Validasi client saja bisa dilewati.
- Setiap panggilan Supabase memeriksa `error`.
- Pesan ke user singkat dan bisa ditindaklanjuti. `error.message` mentah hanya ke console saat dev.
- Hapus data minta konfirmasi.
- URL dari input user hanya boleh `http:`/`https:`. Link eksternal pakai `rel="noopener noreferrer"`.

## Larangan

- Password, `service_role` key, atau token rahasia di `src/` atau di git. (Anon key memang publik; boleh ada sebagai default.)
- Auth buatan sendiri di client.
- `dangerouslySetInnerHTML`.
- Mematikan RLS atau membuat policy untuk `anon` supaya "jalan dulu".
- Menyalin blok form/tabel antar halaman.
- Mengubah rumus di PRD bagian 5 tanpa konfirmasi.
- Menguji hapus/ubah pada data production.

## Gaya

Jawab dan komentari seperlunya. Komentar menjelaskan *kenapa*, bukan mengulang kode. Sebutkan yang belum diuji.
