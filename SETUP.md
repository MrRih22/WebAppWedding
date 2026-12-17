# Cara rilis

Urutan ini penting. Setelah langkah 4, situs versi lama berhenti bisa baca data, jadi lakukan 4-6 sekaligus.

1. Backup: sudah dibuat di database, schema `backup_20261217`.
2. Jalankan `migrations/20261217000000_persiapan.sql` (sudah dijalankan 17 Des 2026).
3. Authentication > Users > Add user: buat dua akun (centang auto confirm). Pakai password baru.
4. Authentication > Sign In / Providers: matikan "Allow new users to sign up".
5. Jalankan `supabase/tambah-anggota.sql` (ganti emailnya).
6. Jalankan `migrations/20261217000001_kunci.sql` dan merge ke `main` di waktu yang sama.
7. Login di HP dan laptop, tambah/edit/hapus satu data uji, pastikan sinkron.

Cek tidak ada tabel lain yang terbuka:

```sql
select tablename, rowsecurity from pg_tables where schemaname = 'public';
select tablename, policyname, roles from pg_policies where schemaname = 'public';
```

Semua `rowsecurity` harus `true`.
