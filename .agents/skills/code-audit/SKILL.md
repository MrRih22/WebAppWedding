---
name: code-audit
description: Checklist audit bug, keamanan, performa, dan test. Pakai sebelum commit, saat review, atau saat menelusuri bug.
---

# Audit

Laporkan temuan sebagai: tingkat (kritis/sedang/ringan), file:baris, cara reproduksi, perbaikan. Jangan lapor dugaan sebagai fakta.

## Keamanan
- [ ] `git grep -nE "password|service_role|eyJ"` bersih dari rahasia
- [ ] Tanpa login, `select`/`insert`/`delete` ke tiap tabel ditolak atau kosong
- [ ] User login yang bukan `app_members` tidak bisa akses
- [ ] Link dari data user tidak bisa berupa `javascript:`
- [ ] Tidak ada detail error database di layar
- [ ] `npm audit` tidak ada high/critical yang relevan

## Bug yang sering muncul di repo ini
- Nama kolom beda huruf (`islunas`/`isLunas`, `nohp`/`noHp`)
- Field ada di form tapi tidak masuk payload
- `error` dari Supabase diabaikan
- Angka masih string saat dijumlah atau diurutkan
- `.toLowerCase()` pada kolom yang bisa `null`
- Menu tanpa route

## Performa
- [ ] Satu perubahan tidak memuat ulang semua tabel
- [ ] Recharts dan halaman berat di-`lazy()`
- [ ] Cek ukuran bundle dari output `npm run build`

## Test
`node --test` di `tests/`. Test komponen butuh Vitest + Testing Library (belum dipasang). Prioritas:
1. Unit `lib/`: dana terkumpul, kurang dana, progres. Kasus: data kosong, target 0, melebihi 100%, nilai `null`/string.
2. Unit: pembuatan link undangan (spasi, `&`, `#`, emoji).
3. Komponen: submit gagal menampilkan error dan isian form tidak hilang.
4. Komponen: route privat redirect tanpa sesi.
5. RLS: diuji di Supabase lokal, bukan production.

Mock `services/`, bukan internal SDK. Bug yang diperbaiki wajib punya test yang gagal tanpa perbaikannya.

## Selesai jika
`npm run lint`, `npm test`, `npm run build` lolos, dan alur yang diubah sudah dicoba di lebar HP.
