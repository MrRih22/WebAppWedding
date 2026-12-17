# PRD: Rasyid & Irma Wedding Planner

Disusun dari kode di `main` per 17 Desember 2026. Skema database dibaca dari query di frontend, belum dicocokkan dengan dashboard Supabase.

## 1. Masalah dan solusi

Persiapan nikah tersebar di chat, catatan, dan spreadsheet: dana, tabungan, tugas, tamu, seserahan, mahar, kontak vendor. Dua orang sulit melihat angka dan status yang sama.

Solusi: satu web app privat untuk berdua, data tersimpan di cloud dan sinkron realtime, dengan satu angka persentase kesiapan.

**Bukan tujuan:** produk SaaS multi-pasangan, pendaftaran publik, payment gateway, pembuat undangan digital (sudah terpisah di `wedding-invitation-13.netlify.app`).

## 2. Pengguna

| Pengguna | Kebutuhan |
|---|---|
| Azzam | Pantau dana vs target, catat pengeluaran, bagi tugas |
| Irma | Sama, terutama dari HP |

Hak akses keduanya sama. Tidak ada pengguna lain. Tamu undangan tidak pernah masuk ke aplikasi ini.

## 3. Fitur dan prioritas

**Status:** P0, P1, dan P2 di bawah sudah dikerjakan di kode. P0 baru berlaku setelah langkah di `SETUP.md` dijalankan. Tabel di bawah adalah catatan kondisi sebelumnya.

### Sudah ada
Login, dashboard finansial, budget, tabungan, tugas, tamu + link undangan, seserahan, mahar, kontak vendor/keluarga, progres keseluruhan, sinkron realtime.

### P0: keamanan (kerjakan sebelum fitur apa pun)

| Masalah | Lokasi | Dampak |
|---|---|---|
| Password ditulis langsung di kode, repo publik | `context/WeddingContext.jsx` | Siapa pun bisa login |
| Login hanya dicek di browser | idem | Bisa dilewati dengan mengisi `localStorage` sendiri |
| Semua request ke Supabase memakai role `anon` | `supabaseClient.js` | Karena aplikasi bisa baca/tulis tanpa Supabase Auth, orang lain yang punya anon key (ada di repo) hampir pasti bisa membaca, mengubah, dan menghapus semua data, termasuk nama, alamat, dan nomor HP |

Selesai jika:
- Login memakai Supabase Auth, dua akun, signup dimatikan.
- RLS aktif di semua tabel, policy lama untuk `anon` sudah di-drop.
- Request `select` dengan anon key tanpa login mengembalikan 0 baris.
- Password lama tidak dipakai lagi di mana pun (masih ada di riwayat git).

Backup data (export CSV per tabel) sebelum migrasi.

### P1: bug

| Bug | Penyebab | Selesai jika |
|---|---|---|
| Progres budget tidak menghitung item lunas setelah reload | Disimpan sebagai `islunas`, dihitung dari `isLunas` | Hanya `islunas` yang dipakai |
| Link undangan hasil edit manual hilang setelah reload | `customLink` tidak ikut disimpan | Ada kolom `custom_link` dan tersimpan |
| Menu "Vendor" balik ke Dashboard | Route `/vendor` tidak ada | Menu dihapus atau halaman dibuat |
| Dua navigasi bawah bertumpuk di HP | `Layout.jsx` dan `MobileMenuWrapper` sama-sama `fixed bottom-0` | Satu komponen navigasi |
| Favicon hilang di production | `index.html` menunjuk `src/assets/` | Menunjuk `/favicon.svg` |
| Gagal hapus/ubah status tidak memberi tahu user | Error diabaikan di beberapa handler | Semua mutasi menampilkan pesan gagal |

### P2: perapian
- Komponen bersama: form field, tabel/kartu, dialog konfirmasi hapus, format rupiah.
- State loading dan kosong di setiap halaman.
- Tabel jadi kartu di layar < 768px.
- Realtime hanya memuat ulang tabel yang berubah.
- Test untuk kalkulasi uang dan progres.

### Nanti
Export CSV/Excel, pengingat jatuh tempo, hitung mundur hari H, konfirmasi kehadiran tamu (RSVP), PWA.

## 4. User flow

**Masuk:** buka app → isi email dan password → Dashboard. Sesi habis → kembali ke login.

**Target dan tabungan:** Dashboard → isi target dana → Simpan → menu Tabungan → catat nama, jumlah, tanggal → dana terkumpul dan grafik berubah di kedua perangkat.

**Pengeluaran:** Budget → pilih kategori → isi rencana, aktual, dibayar, jatuh tempo → Tambah → centang Lunas saat selesai.

**Tugas:** Tugas → isi nama, PIC, deadline → klik status untuk memutar Belum → In Progress → Selesai.

**Undangan:** Tamu → isi nama (link terisi otomatis) → Salin → kirim lewat WA → ubah status jadi Sudah Dikirim.

**Seserahan/mahar:** tambah item dan harga → ubah status Sudah setelah dibeli.

## 5. Aturan bisnis (mengikuti kode sekarang)

- `terkumpul = total tabungan + total dibayar`
- `kurang dana = max(target - terkumpul, 0)`
- `sisa tersedia = total tabungan`
- `progres = rata-rata persentase dari: tugas selesai, budget lunas, undangan terkirim, seserahan sudah, mahar sudah, terkumpul/target (maks 100%)`. Modul tanpa data tidak dihitung.

Rumus `terkumpul` menganggap pembayaran **tidak** diambil dari tabungan yang sudah dicatat. Kalau kalian membayar vendor dari tabungan itu, uangnya terhitung dua kali. Pastikan dulu mana yang benar sebelum menyentuh kalkulasi.

## 6. Skema database

Tabel berdiri sendiri, tanpa foreign key antar modul. Tipe data perlu dicek di Supabase.

| Tabel | Kolom |
|---|---|
| `budgets` | `id, kategori, deskripsi, rencana, aktual, dibayar, jatuhtempo, islunas` |
| `savings` | `id, nama, jumlah, tanggal` |
| `config` | `id (selalu 1), rencanadana` |
| `tasks` | `id, jenis, pic, deadline, status` |
| `guests` | `id, nama, pihak, hubungan, alamat, status` + `custom_link` (baru) |
| `seserahan` | `id, item, qty, harga, status, link, keterangan` |
| `mahar` | `id, item, harga, status, keterangan` |
| `contacts` | `id, nama, role, nohp, notes` |
| `app_members` (baru) | `user_id → auth.users.id, display_name` |

`id` sekarang dibuat di client dengan `Date.now()`. Untuk tabel baru pakai identity/uuid dari database.
