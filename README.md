# FlashWash Car & Bike Care — Sistem Informasi Manajemen Pelayanan & Inventaris

AXIS 2026 | Frontend Development Competition | GALAKSI 2026

**Kategori:** A  
**Tim:** [Isi Nama Tim]  
**Perguruan Tinggi:** Universitas Islam Negeri Sultan Syarif Kasim Riau  
**Status proyek:** Siap dinilai

## 1. Ringkasan Proyek

FlashWash Car & Bike Care adalah aplikasi web *pure frontend* untuk mendigitalisasi operasional usaha jasa pencucian kendaraan bermotor (motor dan mobil). Aplikasi ini menyelesaikan kendala pencatatan antrean manual di buku tulis, kartu stempel loyalitas fisik yang mudah hilang, ketidakakuratan tarif, serta kekosongan stok bahan operasional yang sering tidak terpantau.

Melalui antarmuka responsif di browser, pelanggan dapat memilih paket, mendaftar antrean secara mandiri, dan melacak progres cucian secara *real-time*. Di sisi internal, kasir dan pemilik dapat mengelola antrean *dual-entry*, promo loyalitas "Cuci 5x Gratis 1x", notifikasi WhatsApp 1-klik, mutasi inventaris anti-minus, dashboard analitik, hingga cetak struk dan laporan operasional PDF.

## 2. Kategori Studi Kasus

Pilih **satu** kategori yang sesuai:

* **A. Business & Enterprise Digitalization**: digitalisasi proses bisnis, produk, transaksi, dan persediaan.

**Kategori terpilih:** **A. Business & Enterprise Digitalization** — karena FlashWash berfokus pada digitalisasi alur pelayanan usaha jasa cuci kendaraan, pengelolaan katalog layanan, pencatatan transaksi dengan penguncian tarif (*price snapshot*), program loyalitas pelanggan, dan manajemen mutasi persediaan bahan operasional.

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| :--- | :--- | :--- | :--- |
| 1 | Navigasi ke fitur utama | Pelanggan, Kasir, Pemilik | Halaman publik responsif dengan katalog paket klik-otomatis, *skip-to-content link*, serta sidebar navigasi *sticky* berbasis peran pada panel internal. |
| 2 | Pencarian atau penyaringan data | Pelanggan, Kasir, Pemilik | Pelacakan status cucian via kode antrean/plat nomor, pencarian & filter pill status transaksi, serta filter rentang tanggal pada laporan. |
| 3 | Antrean Dual-Entry, Promo 5x+1 & Inventaris | Pelanggan, Kasir | Pendaftaran mandiri & *walk-in*, stepper visual 4 tahap, stempel loyalitas otomatis (`BM 1234 FW` = Rp 0), notifikasi WA 1-klik (`wa.me`), serta mutasi stok anti-negatif dengan peringatan *low stock* (≤ 5). |
| 4 | Dashboard KPI, Master Data & Laporan PDF | Pemilik | Grafik Chart.js (Motor vs Mobil & tren 7 hari), CRUD master paket layanan (*price snapshot*) dan akun kasir (proteksi `ON DELETE RESTRICT`), ekspor CSV, serta cetak struk/nota dan laporan PDF (`@media print`). |

## 4. Teknologi yang Digunakan

* **Teknologi frontend:** HTML5, CSS3, Bootstrap 5.3, JavaScript (ES6+), dan Chart.js 4.4.
* **Sumber data:** Data simulasi JSON yang disimpan secara persisten di browser menggunakan `localStorage` (`assets/js/db.js`), lengkap dengan fitur **Reset Data Demo** di sidebar.
* **Hosting:** Vercel

## 5. Alur Pengguna

1. **Pelanggan (`index.html` — tanpa login):** Memilih salah satu dari 4 paket layanan pada katalog untuk mengisi formulir otomatis, mendaftar antrean mandiri (coba plat **`BM 1234 FW`** untuk melihat deteksi otomatis promo *Cuci 5x Gratis 1x* menjadi Rp 0), lalu memasukkan kode antrean (misal `FW-010`) atau plat nomor pada kolom **Cek Status** untuk melihat *stepper* 4 tahap (*Antre, Dicuci, Selesai, Diambil*) dan Kartu Stempel Loyalitas.
2. **Kasir (`login.html` → `panel.html`):** Login sebagai Kasir, mencatat pelanggan *walk-in* atau mengambil alih antrean mandiri (`FW-011`), memperbarui status cucian, mengirim notifikasi WhatsApp 1-klik (`wa.me`) saat status *Selesai*, mencetak struk/nota (`@media print`), mengekspor CSV, serta mencatat mutasi Barang Masuk/Keluar pada menu **Mutasi Inventaris** (validasi penolakan stok minus & indikator *Low Stock* ≤ 5).
3. **Pemilik (`login.html` → `panel.html`):** Login sebagai Pemilik, memantau KPI harian dan grafik **Chart.js** di Dashboard, mengelola CRUD **Paket & Tarif Layanan** dan **Kelola Akun Kasir** (dilindungi simulasi `ON DELETE RESTRICT`), serta memfilter dan mencetak **Rekap & Laporan PDF** (transaksi pelayanan & mutasi inventaris).

## 6. Menjalankan Karya

Aplikasi ini bersifat *pure frontend* (HTML/CSS/JS statis) tanpa memerlukan server backend atau instalasi dependensi:

* **Akses langsung (Online):** Buka tautan website yang telah di-deploy pada bagian 8.
* **Menjalankan secara lokal:** Clone atau ekstrak repositori ini, lalu buka file `index.html` langsung di browser modern (Chrome, Edge, Firefox), atau jalankan melalui ekstensi **Live Server** di VS Code / perintah `npx serve .` di terminal.

## 7. Pengujian Fungsional

| Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| :--- | :--- | :--- | :--- |
| Buka menu utama | Halaman tujuan tampil | Katalog 4 paket, form daftar mandiri, cek status, dan papan antrean tampil lengkap. | Lulus |
| Coba fitur utama | Hasil sesuai tugas pengguna | Daftar *dual-entry*, promo 5x+1, update status, WA 1-klik, mutasi anti-minus, grafik Chart.js, CRUD master, dan cetak PDF berjalan penuh. | Lulus |
| Navigasi papan ketik | Fokus dapat diikuti | Seluruh tombol, tautan, dan input dapat diakses dengan `Tab` disertai indikator `:focus-visible` dan *skip-link*. | Lulus |
| Tampilan mobile | Antarmuka responsif | Grid Bootstrap 5, kartu stempel, tabel responsif, dan sidebar panel beradaptasi rapi pada layar ponsel. | Lulus |

## 8. Tautan Karya

* **Website yang sudah di-deploy:** https://flashwash-axis2026.vercel.app
* **Repository source code:** https://github.com/xansyntax/flashwash-axis2026
* **Video demo (maksimal 3 menit):** [Isi Tautan YouTube / Google Drive]
* **Dokumen ringkasan PDF (3 sampai 5 halaman):** [Isi Nama File / Tautan PDF]

Pastikan seluruh tautan dapat diakses oleh dewan juri selama penjurian.

## 9. Akun Demonstrasi untuk Juri

Aplikasi menyediakan akses login untuk peran **Pemilik** dan **Kasir** melalui halaman `login.html`. Sesuai ketentuan keamanan panitia, kredensial akun demonstrasi dikirimkan melalui formulir pengumpulan resmi panitia, bukan dicantumkan pada README publik ini.

## 10. Tim Pengembang

* Awwal Rahmadillah Putra
* Rizki Rama Dani

## 11. Lisensi dan Atribusi

* **Bootstrap 5.3** — MIT License (https://getbootstrap.com)
* **Chart.js 4.4** — MIT License (https://www.chartjs.org)
* **Google Fonts (Plus Jakarta Sans)** — SIL Open Font License

---

**AXIS 2026**  
*Where Innovation Meets Web Technology.*