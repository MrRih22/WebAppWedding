---
name: ui-standards
description: Aturan UI wedding planner. Pakai saat membuat atau mengubah halaman, komponen, form, tabel, grafik, atau navigasi.
---

# UI

## Dasar
- Rancang di lebar 360px dulu, lalu `md:` dan `lg:`.
- Warna hanya dari token `tailwind.config.js`: `sage`, `gold`, `pastel`, plus merah untuk bahaya. Kalau butuh shade baru, tambahkan di config. Kelas seperti `sage-700` belum terdefinisi dan diam-diam tidak berefek.
- `font-serif` untuk judul halaman dan angka utama, sans untuk sisanya.
- Skala: judul `text-2xl`, subjudul `text-lg font-bold`, isi `text-sm`, meta `text-xs`.
- Radius: kartu `rounded-2xl`, input/tombol `rounded-lg`. Bayangan hanya `shadow-sm`, kecuali dialog.
- Grafik pakai turunan palet di atas, bukan warna neon. Jumlah warna >= jumlah kategori.

## Komponen (buat sekali di `components/`)
`Card`, `Button` (primary, secondary, danger), `Field` (label + input + pesan error), `DataList` (tabel di desktop, kartu di HP), `StatusBadge`, `ConfirmDialog`, `EmptyState`, `Money`.

## Navigasi
Satu daftar menu di satu file, dipakai sidebar dan menu HP. Setiap item harus punya route.

## State
Setiap daftar punya empat: loading, kosong (dengan ajakan mengisi), error (dengan tombol coba lagi), berisi.
Tombol submit nonaktif selama menyimpan.

## Aksesibilitas
- Setiap input punya `<label>`; placeholder bukan label.
- Tombol ikon punya `aria-label`.
- Target sentuh minimal 44x44px.
- `focus-visible` terlihat. Kontras teks minimal 4.5:1 (cek teks abu-abu muda dan putih di atas `sage-500`).
- Status tidak dibedakan hanya lewat warna.
- Dialog: fokus terkunci, Esc menutup.

## Input angka
`inputMode="numeric"`, tolak negatif, tampilkan pratinjau rupiah.

## Cek sebelum selesai
360px tanpa scroll horizontal halaman, keyboard saja bisa dipakai, data panjang (nama 60 karakter, Rp1.000.000.000) tidak merusak layout.
