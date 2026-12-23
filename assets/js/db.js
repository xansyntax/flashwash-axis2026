/* FlashWash Pure Frontend Data Engine (localStorage + JSON Seeding) */
const FW_STORAGE_KEY = 'flashwash_axis2026_db_v1';
const FW_SESSION_KEY = 'flashwash_axis2026_session';

function getTodayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getNowTimestamp() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${getTodayStr(0)} ${hh}:${mi}`;
}

function getSeedData() {
  return {
    users: [
      { id_user: 1, nama_lengkap: 'Owner FlashWash', username: 'pemilik', password: 'pemilik123', role: 'pemilik' },
      { id_user: 2, nama_lengkap: 'Kasir Satu', username: 'kasir1', password: 'kasir123', role: 'kasir' }
    ],
    layanan: [
      { id_layanan: 1, nama_layanan: 'Cuci Motor Reguler / Bebek / Matic', jenis_kendaraan: 'Motor', harga: 15000 },
      { id_layanan: 2, nama_layanan: 'Cuci Motor Besar / Sport / Moge', jenis_kendaraan: 'Motor', harga: 20000 },
      { id_layanan: 3, nama_layanan: 'Cuci Mobil Kecil / City Car (4 Seat)', jenis_kendaraan: 'Mobil', harga: 40000 },
      { id_layanan: 4, nama_layanan: 'Cuci Mobil Besar / SUV / MPV (6 Seat)', jenis_kendaraan: 'Mobil', harga: 50000 }
    ],
    inventaris: [
      { id_barang: 1, nama_barang: 'Shampoo Salju Konsentrat', stok: 25, satuan: 'Liter', updated_at: `${getTodayStr(-1)} 09:15` },
      { id_barang: 2, nama_barang: 'Semir Ban Silicone', stok: 4, satuan: 'Botol', updated_at: `${getTodayStr(-1)} 10:30` },
      { id_barang: 3, nama_barang: 'Kain Lap Microfiber', stok: 30, satuan: 'Pcs', updated_at: `${getTodayStr(-1)} 11:00` },
      { id_barang: 4, nama_barang: 'Pengharum Kabin Spray', stok: 3, satuan: 'Botol', updated_at: `${getTodayStr(-1)} 14:20` }
    ],
    log_inventaris: [
      { id_log: 1, id_barang: 1, id_user: 1, jenis: 'Masuk', jumlah: 30, keterangan: 'Restock awal dari supplier utama', tanggal: `${getTodayStr(-5)} 08:00` },
      { id_log: 2, id_barang: 1, id_user: 2, jenis: 'Keluar', jumlah: 5, keterangan: 'Pengambilan jerigen ke area cuci', tanggal: `${getTodayStr(-2)} 09:00` },
      { id_log: 3, id_barang: 2, id_user: 1, jenis: 'Masuk', jumlah: 10, keterangan: 'Pembelian botol semir silicone', tanggal: `${getTodayStr(-4)} 08:30` },
      { id_log: 4, id_barang: 2, id_user: 2, jenis: 'Keluar', jumlah: 6, keterangan: 'Pemakaian operasional pekan ini', tanggal: `${getTodayStr(-1)} 10:30` },
      { id_log: 5, id_barang: 4, id_user: 2, jenis: 'Keluar', jumlah: 2, keterangan: 'Pengambilan spray pewangi mobil', tanggal: `${getTodayStr(-1)} 14:20` }
    ],
    transaksi: [
      { id_transaksi: 1, kode_antrean: 'FW-001', plat_nomor: 'BM 1234 FW', nama_pelanggan: 'Raka Pratama', no_hp: '6281270001111', id_layanan: 1, id_user: 2, total_bayar: 15000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-6)} 09:10` },
      { id_transaksi: 2, kode_antrean: 'FW-002', plat_nomor: 'BM 1234 FW', nama_pelanggan: 'Raka Pratama', no_hp: '6281270001111', id_layanan: 1, id_user: 2, total_bayar: 15000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-5)} 10:20` },
      { id_transaksi: 3, kode_antrean: 'FW-003', plat_nomor: 'BM 2045 GH', nama_pelanggan: 'Siti Rahma', no_hp: '6281371112222', id_layanan: 3, id_user: 2, total_bayar: 40000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-4)} 11:05` },
      { id_transaksi: 4, kode_antrean: 'FW-004', plat_nomor: 'BM 1234 FW', nama_pelanggan: 'Raka Pratama', no_hp: '6281270001111', id_layanan: 2, id_user: 2, total_bayar: 20000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-3)} 13:15` },
      { id_transaksi: 5, kode_antrean: 'FW-005', plat_nomor: 'BM 8810 ZX', nama_pelanggan: 'Budi Santoso', no_hp: '6282172223333', id_layanan: 4, id_user: 1, total_bayar: 50000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-2)} 14:40` },
      { id_transaksi: 6, kode_antrean: 'FW-006', plat_nomor: 'BM 1234 FW', nama_pelanggan: 'Raka Pratama', no_hp: '6281270001111', id_layanan: 1, id_user: 2, total_bayar: 15000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-2)} 16:00` },
      { id_transaksi: 7, kode_antrean: 'FW-007', plat_nomor: 'BM 1234 FW', nama_pelanggan: 'Raka Pratama', no_hp: '6281270001111', id_layanan: 1, id_user: 2, total_bayar: 15000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(-1)} 09:30` },
      { id_transaksi: 8, kode_antrean: 'FW-008', plat_nomor: 'BM 7676 HG', nama_pelanggan: 'Nabil', no_hp: '6281274445555', id_layanan: 3, id_user: 2, total_bayar: 40000, is_promo: 0, status_cucian: 'Diambil', waktu_masuk: `${getTodayStr(0)} 08:45` },
      { id_transaksi: 9, kode_antrean: 'FW-009', plat_nomor: 'BM 8871 HG', nama_pelanggan: 'Varel', no_hp: '6288271538856', id_layanan: 1, id_user: 2, total_bayar: 15000, is_promo: 0, status_cucian: 'Selesai', waktu_masuk: `${getTodayStr(0)} 09:20` },
      { id_transaksi: 10, kode_antrean: 'FW-010', plat_nomor: 'BM 1221 TH', nama_pelanggan: 'Abel', no_hp: '6281122334421', id_layanan: 1, id_user: 1, total_bayar: 15000, is_promo: 0, status_cucian: 'Dicuci', waktu_masuk: `${getTodayStr(0)} 10:05` },
      { id_transaksi: 11, kode_antrean: 'FW-011', plat_nomor: 'BM 3310 AA', nama_pelanggan: 'Andi Saputra', no_hp: '6281275556666', id_layanan: 3, id_user: null, total_bayar: 40000, is_promo: 0, status_cucian: 'Antre', waktu_masuk: `${getTodayStr(0)} 10:30` }
    ]
  };
}

const DB = {
  load() {
    const raw = localStorage.getItem(FW_STORAGE_KEY);
    if (!raw) {
      const seed = getSeedData();
      this.save(seed);
      return seed;
    }
    try {
      return JSON.parse(raw);
    } catch {
      const seed = getSeedData();
      this.save(seed);
      return seed;
    }
  },
  save(data) {
    localStorage.setItem(FW_STORAGE_KEY, JSON.stringify(data));
  },
  reset() {
    const seed = getSeedData();
    this.save(seed);
    return seed;
  },
  getSession() {
    const raw = sessionStorage.getItem(FW_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  setSession(user) {
    sessionStorage.setItem(FW_SESSION_KEY, JSON.stringify(user));
  },
  clearSession() {
    sessionStorage.removeItem(FW_SESSION_KEY);
  }
};

// Helpers
function rupiah(n) {
  return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function normalizePlat(plat) {
  return String(plat || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

function normalizeHp(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return digits;
}

function cekLoyalitas(db, platNomor) {
  const plat = normalizePlat(platNomor);
  if (!plat) return { riwayat: 0, stempel: 0, berhakGratis: false };
  const riwayat = db.transaksi.filter(t => t.plat_nomor === plat && t.status_cucian === 'Diambil').length;
  const promoAktif = db.transaksi.some(t => t.plat_nomor === plat && t.status_cucian !== 'Diambil' && t.is_promo === 1);
  const stempel = riwayat % 6;
  const berhakGratis = riwayat > 0 && ((riwayat + 1) % 6 === 0) && !promoAktif;
  return { riwayat, stempel, berhakGratis };
}

function generateKodeAntrean(db) {
  const maxNum = db.transaksi.reduce((acc, t) => {
    const m = String(t.kode_antrean).match(/\d+/);
    return m ? Math.max(acc, parseInt(m[0], 10)) : acc;
  }, 0);
  return 'FW-' + String(maxNum + 1).padStart(3, '0');
}

function buildWaLink(trx) {
  const hp = normalizeHp(trx.no_hp);
  if (!hp) return '';
  const totalText = trx.is_promo === 1 ? 'GRATIS (Reward Cuci 5x Gratis 1x!)' : rupiah(trx.total_bayar);
  const msg = `Halo ${trx.nama_pelanggan},
Kendaraan Anda *${trx.plat_nomor}* (Kode: *${trx.kode_antrean}*) di *FlashWash Car & Bike Care* sudah *SELESAI* dicuci!
Total Tagihan: *${totalText}*`;
  return `https://wa.me/${encodeURIComponent(hp)}?text=${encodeURIComponent(msg)}`;
}

function exportTableToCsv(filename, headers, rows) {
  const csvLines = [headers.join(',')];
  rows.forEach(r => {
    csvLines.push(r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
  });
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
