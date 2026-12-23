# FlashWash Car & Bike Care — AXIS 2026 (Kategori A)

Aplikasi Web **Pure Frontend (HTML5, CSS3, Bootstrap 5, JavaScript ES6+, Chart.js)** untuk digitalisasi operasional jasa pencucian kendaraan, program loyalitas pelanggan (Cuci 5x Gratis 1x), dan manajemen inventaris bahan operasional. Seluruh data demonstrasi tersimpan secara persisten di browser menggunakan **JSON + `localStorage`** (tanpa PHP / server backend).

## Kategori Studi Kasus
**Kategori A: Business & Enterprise Digitalization**

## Akun Demo Staf Internal (`login.html`)
- **Pemilik (Owner):** `pemilik` / `pemilik123`
- **Kasir:** `kasir1` / `kasir123`

## Langkah Mencoba Alur Utama
1. **Halaman Publik (`index.html`):**
   - Klik salah satu dari 4 kartu **Katalog Paket & Tarif Resmi** untuk mengisi otomatis form pendaftaran.
   - Coba daftarkan plat **`BM 1234 FW`** (sudah memiliki 5x riwayat *Diambil* di data contoh) untuk melihat deteksi otomatis **Promo Cuci 5x Gratis 1x (Rp 0)**.
   - Lacak kode antrean (misal `FW-010`) pada kolom **Cek Status** untuk melihat *stepper* 4 tahap dan Kartu Stempel Loyalitas.
2. **Panel Kasir (`login.html` → `panel.html`):**
   - Login sebagai `kasir1` / `kasir123`.
   - Ambil alih antrean mandiri (`FW-011`), ubah status *Antre → Dicuci → Selesai → Diambil*, coba tombol **Kirim WA** (`wa.me`), **Cetak Struk/Nota**, dan **Export CSV**.
   - Buka menu **Mutasi Inventaris**, coba kurangi stok melebihi saldo untuk menguji validasi anti-negatif, dan lihat penanda **Low Stock (≤ 5)**.
3. **Panel Pemilik (`login.html` → `panel.html`):**
   - Login sebagai `pemilik` / `pemilik123`.
   - Pantau KPI harian dan grafik **Chart.js** (Motor vs Mobil & Tren 7 Hari).
   - Uji CRUD **Paket & Tarif Layanan** serta **Kelola Akun Kasir** (dilengkapi proteksi `ON DELETE RESTRICT`).
   - Buka **Rekap & Laporan PDF**, filter tanggal, lalu klik **Cetak / PDF** (`@media print`).
   - Klik **Reset Data Demo** di sidebar kapan saja untuk mengembalikan data awal.

## Menjalankan Secara Lokal
Cukup buka file `index.html` langsung di browser modern (Chrome, Edge, Firefox) atau jalankan dengan Live Server / `npx serve`.
