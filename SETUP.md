# Cara rilis

Urutan ini penting. Setelah langkah 4, situs versi lama berhenti bisa baca data, jadi lakukan 4-6 sekaligus.

1. Supabase > Table Editor: export CSV semua tabel (backup).
2. Authentication > Users > Add user: buat dua akun (centang auto confirm). Pakai password baru.
3. Authentication > Sign In / Providers: matikan "Allow new users to sign up".
4. SQL Editor: jalankan `supabase/migrations/20261217000000_rls.sql`.
5. SQL Editor: ganti email di `supabase/tambah-anggota.sql`, lalu jalankan.
6. Merge ke `main` (atau deploy) lewat Netlify.
7. Cek: login di HP dan laptop, tambah/edit/hapus satu data uji, pastikan sinkron.

Cek tidak ada tabel lain yang terbuka:

```sql
select tablename, rowsecurity from pg_tables where schemaname = 'public';
select tablename, policyname, roles from pg_policies where schemaname = 'public';
```

Semua `rowsecurity` harus `true`.
