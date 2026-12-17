---
name: supabase-standards
description: Aturan data, auth, RLS, migration, dan realtime Supabase. Pakai saat menyentuh query, skema, login, atau sinkronisasi.
---

# Supabase

## Auth
- `supabase.auth.signInWithPassword` dan `onAuthStateChange`. Sesi dikelola SDK; jangan simpan sesi sendiri di `localStorage`.
- Buat dua user di dashboard, matikan "Allow new users to sign up".
- URL dan anon key dari `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`. Commit `.env.example`, set nilainya di Netlify. Anon key tetap publik; pelindungnya RLS.

## RLS
Signup mati saja tidak cukup. Akses dibatasi ke anggota terdaftar:

```sql
create table public.app_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null
);
alter table public.app_members enable row level security;
create policy "baca profil sendiri" on public.app_members
  for select to authenticated using (user_id = (select auth.uid()));

create function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_members where user_id = (select auth.uid()))
$$;

-- ulangi untuk setiap tabel data
alter table public.budgets enable row level security;
create policy "anggota penuh" on public.budgets
  for all to authenticated
  using (public.is_member()) with check (public.is_member());
```

Policy permisif digabung dengan OR. Cek policy lama dan drop yang membuka akses `anon`:

```sql
select tablename, policyname, roles, cmd from pg_policies where schemaname = 'public';
```

Urutan rilis: backup → buat user dan isi `app_members` → deploy login baru → aktifkan RLS → verifikasi. Lakukan dalam satu sesi.

## Migration
- Semua perubahan lewat `supabase/migrations/` (`supabase migration new <nama>`). Mulai dengan `supabase db pull` agar skema sekarang tercatat.
- Jangan edit migration yang sudah diterapkan.
- Constraint: `check (jumlah >= 0)`, `check (qty >= 1)`, `check (status in (...))`, `not null` untuk field wajib.
- Seed hanya data palsu, hanya untuk lokal.

## Query
- Hanya dari `services/`. Fungsi melempar error; UI yang menangani.
- Pilih kolom yang dipakai, bukan `*` tanpa alasan.
- Setelah insert, pakai `.select().single()` dan simpan baris dari server.
- `update` kirim field eksplisit, jangan menyebar seluruh objek form.
- Tidak ada query di dalam loop. Ambil sekaligus (`in`, join relasi).

## Realtime
- Satu channel, dibersihkan di cleanup effect.
- Muat ulang hanya `payload.table` yang berubah, atau terapkan `payload.new`/`old`.
- Jangan campur update optimistis dan refetch tanpa dedup berdasarkan `id`.
