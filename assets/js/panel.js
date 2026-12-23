/* FlashWash Panel Controller (Kasir & Pemilik) — Pure Frontend */
const session = DB.getSession();
if (!session) window.location.href = 'login.html';

let currentTab = session.role === 'pemilik' ? 'dashboard' : 'transaksi';
let filterStatusTrx = 'Semua';
let searchTrx = '';
let editLayananId = null;
let chartJenis = null;
let chartTren = null;

document.getElementById('roleLabel').textContent = session.role === 'pemilik' ? 'PANEL PEMILIK (OWNER)' : 'PANEL KASIR';
document.getElementById('userLabel').textContent = session.nama_lengkap;

document.getElementById('btnLogout').addEventListener('click', () => {
  DB.clearSession();
  window.location.href = 'login.html';
});

document.getElementById('btnResetDemo').addEventListener('click', () => {
  if (confirm('Reset seluruh data transaksi, layanan, dan inventaris ke data contoh awal?')) {
    DB.reset();
    showFlash('success', 'Data demonstrasi berhasil direset ke kondisi awal.');
    renderAll();
  }
});

function showFlash(type, msg) {
  document.getElementById('flashArea').innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show py-2" role="alert">
      ${escapeHtml(msg)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>
  `;
}

function renderSidebar() {
  const db = DB.load();
  const lowCount = db.inventaris.filter(b => b.stok <= 5).length;
  document.getElementById('topLowStockBadge').textContent = `Stok Menipis: ${lowCount} item`;
  const subEl = document.getElementById('pageSubtitle');
  if (subEl) {
    const tgl = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    subEl.textContent = `FlashWash Car & Bike Care · ${tgl}`;
  }

  let html = '';
  if (session.role === 'pemilik') {
    html += `<div class="fw-nav-section">Monitoring</div>`;
    html += `<button type="button" class="fw-nav-btn ${currentTab === 'dashboard' ? 'active' : ''}" onclick="switchTab('dashboard')"><span>Dashboard & Grafik</span></button>`;
  }
  html += `<div class="fw-nav-section">Operasional</div>`;
  html += `<button type="button" class="fw-nav-btn ${currentTab === 'transaksi' ? 'active' : ''}" onclick="switchTab('transaksi')"><span>Transaksi & Antrean</span></button>`;
  html += `<button type="button" class="fw-nav-btn ${currentTab === 'inventaris' ? 'active' : ''}" onclick="switchTab('inventaris')"><span>Mutasi Inventaris</span>${lowCount ? `<span class="badge bg-light text-dark rounded-3">${lowCount}</span>` : ''}</button>`;
  if (session.role === 'pemilik') {
    html += `<div class="fw-nav-section">Master & Laporan</div>`;
    html += `<button type="button" class="fw-nav-btn ${currentTab === 'layanan' ? 'active' : ''}" onclick="switchTab('layanan')"><span>Paket & Tarif Layanan</span></button>`;
    html += `<button type="button" class="fw-nav-btn ${currentTab === 'kasir' ? 'active' : ''}" onclick="switchTab('kasir')"><span>Kelola Akun Kasir</span></button>`;
    html += `<button type="button" class="fw-nav-btn ${currentTab === 'laporan' ? 'active' : ''}" onclick="switchTab('laporan')"><span>Rekap & Laporan PDF</span></button>`;
  }
  document.getElementById('sidebarNav').innerHTML = html;
}

function switchTab(tab) {
  currentTab = tab;
  editLayananId = null;
  renderAll();
}

function renderAll() {
  renderSidebar();
  const titles = {
    dashboard: 'Dashboard & Grafik Pemilik',
    transaksi: 'Transaksi & Antrean',
    inventaris: 'Mutasi Inventaris',
    layanan: 'Kelola Paket & Tarif Layanan',
    kasir: 'Kelola Akun Kasir',
    laporan: 'Rekap & Cetak Laporan PDF'
  };
  document.getElementById('pageTitle').textContent = titles[currentTab] || 'Panel';

  if (currentTab === 'dashboard') renderDashboard();
  else if (currentTab === 'transaksi') renderTransaksi();
  else if (currentTab === 'inventaris') renderInventaris();
  else if (currentTab === 'layanan') renderLayanan();
  else if (currentTab === 'kasir') renderKasir();
  else if (currentTab === 'laporan') renderLaporan();
}

/* ==================== 1. DASHBOARD ==================== */
function renderDashboard() {
  const db = DB.load();
  const today = getTodayStr(0);
  const omzetHariIni = db.transaksi.filter(t => t.status_cucian === 'Diambil' && t.waktu_masuk.startsWith(today)).reduce((s, t) => s + t.total_bayar, 0);
  const omzetTotal = db.transaksi.filter(t => t.status_cucian === 'Diambil').reduce((s, t) => s + t.total_bayar, 0);
  const totalKendaraan = db.transaksi.length;
  const totalPromo = db.transaksi.filter(t => t.is_promo === 1).length;
  const antreanAktif = db.transaksi.filter(t => t.status_cucian !== 'Diambil').length;
  const lowItems = db.inventaris.filter(b => b.stok <= 5);

  document.getElementById('viewContainer').innerHTML = `
    <div class="row g-3 mb-4">
      <div class="col-md-6 col-xl-3"><div class="fw-card p-3"><div class="small text-muted fw-bold">PENDAPATAN HARI INI</div><div class="fs-4 fw-bold mt-1">${rupiah(omzetHariIni)}</div><div class="small text-muted">Akumulasi: ${rupiah(omzetTotal)}</div></div></div>
      <div class="col-md-6 col-xl-3"><div class="fw-card p-3"><div class="small text-muted fw-bold">TOTAL KENDARAAN</div><div class="fs-4 fw-bold mt-1">${totalKendaraan} Unit</div><div class="small text-muted">Reward promo diklaim: ${totalPromo}x</div></div></div>
      <div class="col-md-6 col-xl-3"><div class="fw-card p-3"><div class="small text-muted fw-bold">ANTREAN BELUM DIAMBIL</div><div class="fs-4 fw-bold mt-1">${antreanAktif} Unit</div><button class="btn btn-link btn-sm p-0" onclick="switchTab('transaksi')">Kelola di Kasir →</button></div></div>
      <div class="col-md-6 col-xl-3"><div class="fw-card p-3"><div class="small text-muted fw-bold">LOW STOCK ALERT (≤ 5)</div><div class="fs-4 fw-bold text-danger mt-1">${lowItems.length} Item</div><button class="btn btn-link btn-sm p-0" onclick="switchTab('inventaris')">Cek Inventaris →</button></div></div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-lg-6"><div class="fw-card p-3"><h2 class="h6 fw-bold mb-3">Perbandingan Layanan Motor vs Mobil</h2><canvas id="canvasJenis" height="190"></canvas></div></div>
      <div class="col-lg-6"><div class="fw-card p-3"><h2 class="h6 fw-bold mb-3">Tren Pendapatan 7 Hari Terakhir</h2><canvas id="canvasTren" height="190"></canvas></div></div>
    </div>

    <div class="fw-card p-3">
      <h2 class="h6 fw-bold mb-3">Peringatan Stok Menipis (Stok ≤ 5)</h2>
      <div class="table-responsive">
        <table class="table fw-table table-sm align-middle mb-0">
          <thead><tr><th>Nama Barang</th><th>Sisa Stok</th><th>Status</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${lowItems.length ? lowItems.map(b => `
              <tr>
                <td class="fw-semibold">${escapeHtml(b.nama_barang)}</td>
                <td>${b.stok} ${escapeHtml(b.satuan)}</td>
                <td><span class="badge bg-warning text-dark">Segera Restock</span></td>
                <td><button class="btn btn-amber btn-sm" onclick="switchTab('inventaris')">Restock</button></td>
              </tr>
            `).join('') : '<tr><td colspan="4" class="text-center text-muted py-3">Semua stok bahan aman (> 5).</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  let cntMotor = 0, cntMobil = 0;
  db.transaksi.forEach(t => {
    const lay = db.layanan.find(l => l.id_layanan === t.id_layanan);
    if (lay?.jenis_kendaraan === 'Motor') cntMotor++;
    else if (lay?.jenis_kendaraan === 'Mobil') cntMobil++;
  });

  if (chartJenis) chartJenis.destroy();
  chartJenis = new Chart(document.getElementById('canvasJenis'), {
    type: 'bar',
    data: {
      labels: ['Motor', 'Mobil'],
      datasets: [{ label: 'Jumlah Unit', data: [cntMotor, cntMobil], backgroundColor: ['#F59E0B', '#38BDF8'], borderColor: '#0F172A', borderWidth: 1.5 }]
    },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
  });

  const labels = [], values = [];
  for (let i = 6; i >= 0; i--) {
    const dStr = getTodayStr(-i);
    labels.push(dStr.slice(8) + '/' + dStr.slice(5, 7));
    const sum = db.transaksi.filter(t => t.status_cucian === 'Diambil' && t.waktu_masuk.startsWith(dStr)).reduce((s, t) => s + t.total_bayar, 0);
    values.push(sum);
  }
  if (chartTren) chartTren.destroy();
  chartTren = new Chart(document.getElementById('canvasTren'), {
    type: 'line',
    data: {
      labels,
      datasets: [{ label: 'Pendapatan (Rp)', data: values, borderColor: '#0F172A', backgroundColor: 'rgba(22,163,74,0.18)', fill: true, tension: 0.35, pointBackgroundColor: '#16A34A' }]
    },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
  });
}

/* ==================== 2. TRANSAKSI ==================== */
function renderTransaksi() {
  const db = DB.load();
  const filtered = db.transaksi.slice().reverse().filter(t => {
    const matchSt = filterStatusTrx === 'Semua' || t.status_cucian === filterStatusTrx;
    const q = searchTrx.toLowerCase();
    const matchQ = !q || t.kode_antrean.toLowerCase().includes(q) || t.plat_nomor.toLowerCase().includes(q) || t.nama_pelanggan.toLowerCase().includes(q);
    return matchSt && matchQ;
  });

  document.getElementById('viewContainer').innerHTML = `
    <div class="fw-card p-3 mb-4">
      <h2 class="h6 fw-bold mb-3">+ Input Pendaftaran Pelanggan Walk-In</h2>
      <form id="formWalkin" class="row g-2 align-items-end">
        <div class="col-md-2"><label class="form-label small fw-semibold">Plat Nomor *</label><input type="text" id="wPlat" class="form-control form-control-sm" placeholder="BM 9876 XY" required></div>
        <div class="col-md-3"><label class="form-label small fw-semibold">Nama Pelanggan *</label><input type="text" id="wNama" class="form-control form-control-sm" placeholder="Nama lengkap" required></div>
        <div class="col-md-2"><label class="form-label small fw-semibold">No. WA (Opsional)</label><input type="tel" id="wWa" class="form-control form-control-sm" placeholder="0812..."></div>
        <div class="col-md-3"><label class="form-label small fw-semibold">Paket Layanan *</label>
          <select id="wPaket" class="form-select form-select-sm" required>
            <option value="">-- Pilih Paket --</option>
            ${db.layanan.map(l => `<option value="${l.id_layanan}">${escapeHtml(l.nama_layanan)} (${rupiah(l.harga)})</option>`).join('')}
          </select>
        </div>
        <div class="col-md-2"><button type="submit" class="btn btn-amber btn-sm w-100">+ Simpan</button></div>
      </form>
    </div>

    <div class="fw-card p-3">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div class="d-flex gap-2 flex-wrap align-items-center">
          <input type="search" id="inSearchTrx" class="form-control form-control-sm" style="width:230px" placeholder="Cari kode, plat, nama..." value="${escapeHtml(searchTrx)}">
          <div class="d-flex gap-1 flex-wrap" role="group">
            ${['Semua','Antre','Dicuci','Selesai','Diambil'].map(st => `
              <button type="button" class="fw-pill-btn ${filterStatusTrx === st ? 'active' : ''}" onclick="setFilterTrx('${st}')">${st}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-success btn-sm" onclick="eksporCsvTrx()">Export CSV</button>
      </div>
      <div class="table-responsive">
        <table class="table fw-table table-hover align-middle small mb-0">
          <thead>
            <tr><th>Kode</th><th>Plat & Pelanggan</th><th>Paket</th><th>Kasir</th><th>Total (Snapshot)</th><th>Status</th><th>Aksi Kasir</th></tr>
          </thead>
          <tbody>
            ${filtered.map(t => {
              const lay = db.layanan.find(l => l.id_layanan === t.id_layanan);
              const usr = db.users.find(u => u.id_user === t.id_user);
              const waUrl = buildWaLink(t);
              return `
                <tr>
                  <td class="fw-bold">${escapeHtml(t.kode_antrean)}</td>
                  <td>
                    <div class="fw-bold">${escapeHtml(t.plat_nomor)}</div>
                    <div>${escapeHtml(t.nama_pelanggan)}</div>
                    ${t.no_hp ? `<div class="text-muted">WA: ${escapeHtml(t.no_hp)}</div>` : ''}
                  </td>
                  <td><div>${lay ? escapeHtml(lay.nama_layanan) : '-'}</div><div class="text-muted">${escapeHtml(t.waktu_masuk)}</div></td>
                  <td>${usr ? escapeHtml(usr.nama_lengkap) : '<span class="badge bg-secondary-subtle text-dark">Mandiri (Menunggu)</span>'}</td>
                  <td class="fw-bold">${t.is_promo === 1 ? '<span class="text-success">Rp 0 (5x+1)</span>' : rupiah(t.total_bayar)}</td>
                  <td><span class="badge-status st-${t.status_cucian}">${t.status_cucian}</span></td>
                  <td>
                    <div class="d-flex flex-wrap gap-1">
                      ${t.status_cucian === 'Antre' ? `<button class="btn btn-navy btn-sm" onclick="ubahStatus(${t.id_transaksi},'Dicuci')">Proses Cuci</button>` : ''}
                      ${t.status_cucian === 'Dicuci' ? `<button class="btn btn-amber btn-sm" onclick="ubahStatus(${t.id_transaksi},'Selesai')">Tandai Selesai</button>` : ''}
                      ${t.status_cucian === 'Selesai' && waUrl ? `<a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-success btn-sm">Kirim WA</a>` : ''}
                      ${t.status_cucian === 'Selesai' ? `<button class="btn btn-primary btn-sm" onclick="ubahStatus(${t.id_transaksi},'Diambil')">Lunas & Diambil</button>` : ''}
                      <button class="btn btn-outline-dark btn-sm" onclick="bukaStruk(${t.id_transaksi})">${t.status_cucian === 'Diambil' ? 'Nota' : 'Struk'}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('inSearchTrx').addEventListener('input', e => { searchTrx = e.target.value; renderTransaksi(); });
  document.getElementById('formWalkin').addEventListener('submit', e => {
    e.preventDefault();
    const db = DB.load();
    const plat = normalizePlat(document.getElementById('wPlat').value);
    const nama = document.getElementById('wNama').value.trim();
    const wa = normalizeHp(document.getElementById('wWa').value);
    const idLayanan = parseInt(document.getElementById('wPaket').value, 10);
    if (plat.length < 3 || nama.length < 2 || !idLayanan) {
      showFlash('danger', 'Input walk-in tidak valid. Pastikan plat, nama, dan paket terisi.');
      return;
    }
    const lay = db.layanan.find(l => l.id_layanan === idLayanan);
    const loyal = cekLoyalitas(db, plat);
    const isPromo = loyal.berhakGratis ? 1 : 0;
    const total = isPromo ? 0 : lay.harga;
    const kode = generateKodeAntrean(db);
    const newId = db.transaksi.reduce((m, t) => Math.max(m, t.id_transaksi), 0) + 1;
    db.transaksi.push({
      id_transaksi: newId, kode_antrean: kode, plat_nomor: plat, nama_pelanggan: nama,
      no_hp: wa || null, id_layanan: idLayanan, id_user: session.id_user,
      total_bayar: total, is_promo: isPromo, status_cucian: 'Antre', waktu_masuk: getNowTimestamp()
    });
    DB.save(db);
    showFlash('success', isPromo ? `Transaksi ${kode} (${plat}) tersimpan dengan REWARD GRATIS (Cuci 5x Gratis 1x)!` : `Transaksi walk-in ${kode} (${plat}) tersimpan — Total: ${rupiah(total)}.`);
    renderAll();
  });
}

function setFilterTrx(st) { filterStatusTrx = st; renderTransaksi(); }

function ubahStatus(id, nextStatus) {
  const db = DB.load();
  const trx = db.transaksi.find(t => t.id_transaksi === id);
  if (!trx) return;
  trx.status_cucian = nextStatus;
  if (!trx.id_user) trx.id_user = session.id_user; // COALESCE behavior
  DB.save(db);
  showFlash('success', `Status ${trx.kode_antrean} diperbarui menjadi ${nextStatus}.`);
  renderAll();
}

function bukaStruk(id) {
  const db = DB.load();
  const trx = db.transaksi.find(t => t.id_transaksi === id);
  const lay = db.layanan.find(l => l.id_layanan === trx.id_layanan);
  const usr = db.users.find(u => u.id_user === trx.id_user);
  const loyal = cekLoyalitas(db, trx.plat_nomor);
  const judul = trx.status_cucian === 'Diambil' ? 'NOTA PEMBAYARAN' : 'STRUK ANTREAN';

  document.getElementById('strukBody').innerHTML = `
    <div class="fw-struk-box">
      <div class="text-center mb-3">
        <div class="fw-bold fs-4">FLASHWASH</div>
        <div class="small text-muted">Car & Bike Care · Pekanbaru</div>
        <span class="badge bg-success-subtle text-success mt-1">${judul}</span>
      </div>
      <hr>
      <div class="text-center my-2">
        <div class="small text-muted">KODE ANTREAN</div>
        <div class="fs-2 fw-bold">${escapeHtml(trx.kode_antrean)}</div>
        <div class="fw-bold">${escapeHtml(trx.plat_nomor)}</div>
      </div>
      <div class="small my-3">
        <div class="d-flex justify-content-between"><span>Waktu Masuk</span><strong>${escapeHtml(trx.waktu_masuk)}</strong></div>
        <div class="d-flex justify-content-between"><span>Pelanggan</span><strong>${escapeHtml(trx.nama_pelanggan)}</strong></div>
        <div class="d-flex justify-content-between"><span>Paket</span><strong>${lay ? escapeHtml(lay.nama_layanan) : '-'}</strong></div>
        <div class="d-flex justify-content-between"><span>Kasir</span><strong>${usr ? escapeHtml(usr.nama_lengkap) : 'Mandiri'}</strong></div>
        <div class="d-flex justify-content-between"><span>Status</span><strong>${trx.status_cucian}</strong></div>
      </div>
      <div class="p-2 px-3 rounded-3 border border-dark d-flex justify-content-between align-items-center fw-bold">
        <span>TOTAL</span>
        <span class="fs-5">${trx.is_promo === 1 ? 'Rp 0 (GRATIS)' : rupiah(trx.total_bayar)}</span>
      </div>
      <div class="text-center small text-muted mt-3">
        Progres stempel ${escapeHtml(trx.plat_nomor)}: <strong>${loyal.stempel}/5</strong> (Gratis di cuci ke-6!)
      </div>
    </div>
  `;
  new bootstrap.Modal(document.getElementById('modalStruk')).show();
}

function eksporCsvTrx() {
  const db = DB.load();
  const rows = db.transaksi.map(t => {
    const lay = db.layanan.find(l => l.id_layanan === t.id_layanan);
    return [t.kode_antrean, t.waktu_masuk, t.plat_nomor, t.nama_pelanggan, lay?.nama_layanan || '-', t.total_bayar, t.is_promo ? 'Ya' : 'Tidak', t.status_cucian];
  });
  exportTableToCsv('transaksi_flashwash.csv', ['Kode','Waktu','Plat','Pelanggan','Paket','Total','Promo','Status'], rows);
}

/* ==================== 3. INVENTARIS ==================== */
function renderInventaris() {
  const db = DB.load();
  document.getElementById('viewContainer').innerHTML = `
    <div class="row g-3 mb-4">
      <div class="col-lg-7">
        <div class="fw-card p-3 h-100">
          <h2 class="h6 fw-bold mb-3">Catat Mutasi Barang Masuk / Keluar</h2>
          <form id="formMutasi" class="row g-2">
            <div class="col-md-5"><label class="form-label small fw-semibold">Pilih Bahan *</label>
              <select id="mBarang" class="form-select form-select-sm" required>
                <option value="">-- Pilih Bahan --</option>
                ${db.inventaris.map(b => `<option value="${b.id_barang}">${escapeHtml(b.nama_barang)} (Stok: ${b.stok} ${escapeHtml(b.satuan)})</option>`).join('')}
              </select>
            </div>
            <div class="col-md-4"><label class="form-label small fw-semibold">Jenis Mutasi *</label>
              <select id="mJenis" class="form-select form-select-sm"><option value="Masuk">Barang Masuk (+)</option><option value="Keluar">Barang Keluar (-)</option></select>
            </div>
            <div class="col-md-3"><label class="form-label small fw-semibold">Jumlah *</label><input type="number" id="mJumlah" class="form-control form-control-sm" min="1" value="1" required></div>
            <div class="col-md-8"><input type="text" id="mKet" class="form-control form-control-sm" placeholder="Keterangan (misal: Restock supplier / Ambil ke area cuci)"></div>
            <div class="col-md-4"><button type="submit" class="btn btn-amber btn-sm w-100">Simpan Mutasi</button></div>
          </form>
        </div>
      </div>
      <div class="col-lg-5">
        <div class="fw-card p-3 h-100">
          <h2 class="h6 fw-bold mb-3">Tambah Bahan Baru</h2>
          <form id="formTambahBarang" class="row g-2">
            <div class="col-12"><input type="text" id="bNama" class="form-control form-control-sm" placeholder="Nama Bahan Operasional *" required></div>
            <div class="col-6"><input type="text" id="bSatuan" class="form-control form-control-sm" placeholder="Satuan (Liter/Botol/Pcs) *" required></div>
            <div class="col-6"><input type="number" id="bStok" class="form-control form-control-sm" min="0" value="0" placeholder="Stok Awal" required></div>
            <div class="col-12"><button type="submit" class="btn btn-navy btn-sm w-100">+ Tambah ke Inventaris</button></div>
          </form>
        </div>
      </div>
    </div>

    <div class="fw-card p-3 mb-4">
      <h2 class="h6 fw-bold mb-3">Daftar Saldo Stok Bahan Operasional</h2>
      <div class="table-responsive">
        <table class="table fw-table table-hover align-middle small mb-0">
          <thead><tr><th>ID</th><th>Nama Bahan</th><th>Sisa Stok</th><th>Satuan</th><th>Status</th><th>Terakhir Diperbarui</th><th>Aksi</th></tr></thead>
          <tbody>
            ${db.inventaris.slice().sort((a,b) => a.stok - b.stok).map(b => `
              <tr>
                <td class="fw-bold">BRG-${String(b.id_barang).padStart(2,'0')}</td>
                <td class="fw-semibold">${escapeHtml(b.nama_barang)}</td>
                <td class="fw-bold">${b.stok}</td>
                <td>${escapeHtml(b.satuan)}</td>
                <td>${b.stok <= 5 ? '<span class="badge bg-warning text-dark">Low Stock (≤ 5)</span>' : '<span class="badge bg-success-subtle text-success">Aman</span>'}</td>
                <td class="text-muted">${escapeHtml(b.updated_at)}</td>
                <td><button class="btn btn-outline-danger btn-sm" onclick="hapusBarang(${b.id_barang})">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="fw-card p-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="h6 fw-bold mb-0">Riwayat Mutasi Terbaru (log_inventaris)</h2>
        <button class="btn btn-success btn-sm" onclick="eksporCsvLog()">Export CSV</button>
      </div>
      <div class="table-responsive">
        <table class="table table-sm align-middle small mb-0">
          <thead class="table-light"><tr><th>Tanggal</th><th>Barang</th><th>Jenis</th><th>Jumlah</th><th>Staf</th><th>Keterangan</th></tr></thead>
          <tbody>
            ${db.log_inventaris.slice().reverse().map(lg => {
              const brg = db.inventaris.find(b => b.id_barang === lg.id_barang);
              const usr = db.users.find(u => u.id_user === lg.id_user);
              return `
                <tr>
                  <td class="text-muted">${escapeHtml(lg.tanggal)}</td>
                  <td class="fw-semibold">${brg ? escapeHtml(brg.nama_barang) : '-'}</td>
                  <td><span class="badge ${lg.jenis === 'Masuk' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}">${lg.jenis}</span></td>
                  <td class="fw-bold">${lg.jumlah}</td>
                  <td>${usr ? escapeHtml(usr.nama_lengkap) : '-'}</td>
                  <td>${escapeHtml(lg.keterangan)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('formMutasi').addEventListener('submit', e => {
    e.preventDefault();
    const db = DB.load();
    const idBarang = parseInt(document.getElementById('mBarang').value, 10);
    const jenis = document.getElementById('mJenis').value;
    const jumlah = parseInt(document.getElementById('mJumlah').value, 10);
    const ket = document.getElementById('mKet').value.trim() || (jenis === 'Masuk' ? 'Restock bahan' : 'Pemakaian operasional');
    const brg = db.inventaris.find(b => b.id_barang === idBarang);
    if (!brg || jumlah <= 0) return;

    if (jenis === 'Keluar' && jumlah > brg.stok) {
      showFlash('danger', `Mutasi ditolak! Saldo stok ${brg.nama_barang} (${brg.stok}) tidak mencukupi untuk dikurangi ${jumlah}.`);
      return;
    }
    brg.stok = jenis === 'Masuk' ? brg.stok + jumlah : brg.stok - jumlah;
    brg.updated_at = getNowTimestamp();
    const newLogId = db.log_inventaris.reduce((m, l) => Math.max(m, l.id_log), 0) + 1;
    db.log_inventaris.push({ id_log: newLogId, id_barang: idBarang, id_user: session.id_user, jenis, jumlah, keterangan: ket, tanggal: getNowTimestamp() });
    DB.save(db);
    showFlash('success', `Mutasi ${jenis} (${jumlah} ${brg.satuan}) untuk ${brg.nama_barang} berhasil dicatat.`);
    renderAll();
  });

  document.getElementById('formTambahBarang').addEventListener('submit', e => {
    e.preventDefault();
    const db = DB.load();
    const nama = document.getElementById('bNama').value.trim();
    const satuan = document.getElementById('bSatuan').value.trim();
    const stok = parseInt(document.getElementById('bStok').value, 10);
    if (!nama || !satuan || isNaN(stok) || stok < 0) return;
    const newId = db.inventaris.reduce((m, b) => Math.max(m, b.id_barang), 0) + 1;
    db.inventaris.push({ id_barang: newId, nama_barang: nama, stok, satuan, updated_at: getNowTimestamp() });
    if (stok > 0) {
      const newLogId = db.log_inventaris.reduce((m, l) => Math.max(m, l.id_log), 0) + 1;
      db.log_inventaris.push({ id_log: newLogId, id_barang: newId, id_user: session.id_user, jenis: 'Masuk', jumlah: stok, keterangan: 'Stok awal barang baru', tanggal: getNowTimestamp() });
    }
    DB.save(db);
    showFlash('success', `Bahan operasional '${nama}' berhasil ditambahkan.`);
    renderAll();
  });
}

function hapusBarang(id) {
  const db = DB.load();
  const hasLog = db.log_inventaris.some(l => l.id_barang === id);
  if (hasLog) {
    showFlash('danger', 'Barang tidak dapat dihapus karena sudah tercatat pada riwayat mutasi (dilindungi ON DELETE RESTRICT).');
    return;
  }
  db.inventaris = db.inventaris.filter(b => b.id_barang !== id);
  DB.save(db);
  showFlash('success', 'Item bahan berhasil dihapus.');
  renderAll();
}

function eksporCsvLog() {
  const db = DB.load();
  const rows = db.log_inventaris.map(lg => {
    const brg = db.inventaris.find(b => b.id_barang === lg.id_barang);
    return [lg.tanggal, brg?.nama_barang || '-', lg.jenis, lg.jumlah, lg.keterangan];
  });
  exportTableToCsv('mutasi_inventaris_flashwash.csv', ['Tanggal','Barang','Jenis','Jumlah','Keterangan'], rows);
}

/* ==================== 4. LAYANAN (PEMILIK) ==================== */
function renderLayanan() {
  const db = DB.load();
  const editRow = editLayananId ? db.layanan.find(l => l.id_layanan === editLayananId) : null;
  document.getElementById('viewContainer').innerHTML = `
    <div class="row g-3">
      <div class="col-lg-4">
        <div class="fw-card p-3">
          <h2 class="h6 fw-bold mb-3">${editRow ? 'Ubah Paket Layanan' : 'Tambah Paket Layanan'}</h2>
          <form id="formLayanan">
            <div class="mb-2"><label class="form-label small fw-semibold">Nama Paket *</label><input type="text" id="lNama" class="form-control form-control-sm" value="${editRow ? escapeHtml(editRow.nama_layanan) : ''}" required></div>
            <div class="mb-2"><label class="form-label small fw-semibold">Jenis Kendaraan *</label>
              <select id="lJenis" class="form-select form-select-sm">
                <option value="Motor" ${editRow?.jenis_kendaraan === 'Motor' ? 'selected' : ''}>Motor</option>
                <option value="Mobil" ${editRow?.jenis_kendaraan === 'Mobil' ? 'selected' : ''}>Mobil</option>
              </select>
            </div>
            <div class="mb-3"><label class="form-label small fw-semibold">Tarif (Rp) *</label><input type="number" id="lHarga" class="form-control form-control-sm" min="1000" value="${editRow ? editRow.harga : 15000}" required></div>
            <button type="submit" class="btn btn-amber btn-sm w-100">${editRow ? 'Simpan Perubahan' : '+ Tambah Paket'}</button>
            ${editRow ? `<button type="button" class="btn btn-outline-secondary btn-sm w-100 mt-2" onclick="batalEditLayanan()">Batal</button>` : ''}
            <div class="small text-muted mt-3">Mengubah tarif tidak memengaruhi histori transaksi lama karena sistem menyimpan <code>price snapshot</code>.</div>
          </form>
        </div>
      </div>
      <div class="col-lg-8">
        <div class="fw-card p-3">
          <h2 class="h6 fw-bold mb-3">Daftar Master Paket Layanan</h2>
          <div class="table-responsive">
            <table class="table fw-table table-hover align-middle small mb-0">
              <thead><tr><th>ID</th><th>Nama Paket</th><th>Jenis</th><th>Tarif</th><th>Riwayat</th><th>Aksi</th></tr></thead>
              <tbody>
                ${db.layanan.map(l => {
                  const cnt = db.transaksi.filter(t => t.id_layanan === l.id_layanan).length;
                  return `
                    <tr>
                      <td>#${l.id_layanan}</td>
                      <td class="fw-semibold">${escapeHtml(l.nama_layanan)}</td>
                      <td><span class="badge bg-light text-dark border">${l.jenis_kendaraan}</span></td>
                      <td class="fw-bold">${rupiah(l.harga)}</td>
                      <td>${cnt} trx</td>
                      <td>
                        <button class="btn btn-navy btn-sm" onclick="mulaiEditLayanan(${l.id_layanan})">Ubah</button>
                        <button class="btn btn-outline-danger btn-sm" onclick="hapusLayanan(${l.id_layanan})">Hapus</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('formLayanan').addEventListener('submit', e => {
    e.preventDefault();
    const db = DB.load();
    const nama = document.getElementById('lNama').value.trim();
    const jenis = document.getElementById('lJenis').value;
    const harga = parseInt(document.getElementById('lHarga').value, 10);
    if (!nama || harga <= 0) return;

    if (editLayananId) {
      const item = db.layanan.find(l => l.id_layanan === editLayananId);
      if (item) { item.nama_layanan = nama; item.jenis_kendaraan = jenis; item.harga = harga; }
      editLayananId = null;
      showFlash('success', `Paket '${nama}' berhasil diperbarui. Histori lama tetap aman.`);
    } else {
      const newId = db.layanan.reduce((m, l) => Math.max(m, l.id_layanan), 0) + 1;
      db.layanan.push({ id_layanan: newId, nama_layanan: nama, jenis_kendaraan: jenis, harga });
      showFlash('success', `Paket baru '${nama}' berhasil ditambahkan.`);
    }
    DB.save(db);
    renderAll();
  });
}

function mulaiEditLayanan(id) { editLayananId = id; renderLayanan(); }
function batalEditLayanan() { editLayananId = null; renderLayanan(); }
function hapusLayanan(id) {
  const db = DB.load();
  if (db.transaksi.some(t => t.id_layanan === id)) {
    showFlash('danger', 'Paket tidak dapat dihapus karena sudah dipakai pada riwayat transaksi (ON DELETE RESTRICT).');
    return;
  }
  db.layanan = db.layanan.filter(l => l.id_layanan !== id);
  DB.save(db);
  showFlash('success', 'Paket layanan berhasil dihapus.');
  renderAll();
}

/* ==================== 5. AKUN KASIR (PEMILIK) ==================== */
function renderKasir() {
  const db = DB.load();
  document.getElementById('viewContainer').innerHTML = `
    <div class="row g-3">
      <div class="col-lg-4">
        <div class="fw-card p-3">
          <h2 class="h6 fw-bold mb-3">Tambah Akun Kasir Baru</h2>
          <form id="formKasir">
            <div class="mb-2"><label class="form-label small fw-semibold">Nama Lengkap *</label><input type="text" id="kNama" class="form-control form-control-sm" placeholder="Misal: Kasir Dua" required></div>
            <div class="mb-2"><label class="form-label small fw-semibold">Username *</label><input type="text" id="kUser" class="form-control form-control-sm" placeholder="kasir2" required></div>
            <div class="mb-3"><label class="form-label small fw-semibold">Password *</label><input type="password" id="kPass" class="form-control form-control-sm" minlength="6" placeholder="Minimal 6 karakter" required></div>
            <button type="submit" class="btn btn-success btn-sm w-100">+ Buat Akun Kasir</button>
          </form>
        </div>
      </div>
      <div class="col-lg-8">
        <div class="fw-card p-3">
          <h2 class="h6 fw-bold mb-3">Daftar Akun Staf Internal</h2>
          <div class="table-responsive">
            <table class="table fw-table table-hover align-middle small mb-0">
              <thead><tr><th>Nama Lengkap</th><th>Username</th><th>Role</th><th>Aktivitas</th><th>Aksi</th></tr></thead>
              <tbody>
                ${db.users.map(u => {
                  const trxCnt = db.transaksi.filter(t => t.id_user === u.id_user).length;
                  const logCnt = db.log_inventaris.filter(l => l.id_user === u.id_user).length;
                  return `
                    <tr>
                      <td class="fw-semibold">${escapeHtml(u.nama_lengkap)}</td>
                      <td><code>${escapeHtml(u.username)}</code></td>
                      <td><span class="badge ${u.role === 'pemilik' ? 'bg-warning text-dark' : 'bg-secondary'}">${u.role.toUpperCase()}</span></td>
                      <td>${trxCnt} trx · ${logCnt} log</td>
                      <td>${u.role === 'pemilik' ? '<span class="text-muted">Akun Utama</span>' : `<button class="btn btn-outline-danger btn-sm" onclick="hapusKasir(${u.id_user})">Hapus</button>`}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('formKasir').addEventListener('submit', e => {
    e.preventDefault();
    const db = DB.load();
    const nama = document.getElementById('kNama').value.trim();
    const username = document.getElementById('kUser').value.trim();
    const password = document.getElementById('kPass').value;
    if (db.users.some(u => u.username === username)) {
      showFlash('danger', 'Username sudah digunakan.');
      return;
    }
    const newId = db.users.reduce((m, u) => Math.max(m, u.id_user), 0) + 1;
    db.users.push({ id_user: newId, nama_lengkap: nama, username, password, role: 'kasir' });
    DB.save(db);
    showFlash('success', `Akun kasir '${username}' berhasil dibuat.`);
    renderAll();
  });
}

function hapusKasir(id) {
  const db = DB.load();
  if (db.transaksi.some(t => t.id_user === id) || db.log_inventaris.some(l => l.id_user === id)) {
    showFlash('danger', 'Akun kasir tidak dapat dihapus karena memiliki riwayat transaksi/mutasi (ON DELETE RESTRICT).');
    return;
  }
  db.users = db.users.filter(u => u.id_user !== id);
  DB.save(db);
  showFlash('success', 'Akun kasir berhasil dihapus.');
  renderAll();
}

/* ==================== 6. LAPORAN PDF (PEMILIK) ==================== */
let lapAwal = getTodayStr(-7);
let lapAkhir = getTodayStr(0);

function renderLaporan() {
  const db = DB.load();
  const rows = db.transaksi.filter(t => {
    const d = t.waktu_masuk.slice(0, 10);
    return d >= lapAwal && d <= lapAkhir;
  }).slice().reverse();

  const logRows = db.log_inventaris.filter(lg => {
    const d = lg.tanggal.slice(0, 10);
    return d >= lapAwal && d <= lapAkhir;
  }).slice().reverse();

  const omzet = rows.filter(t => t.status_cucian === 'Diambil').reduce((s, t) => s + t.total_bayar, 0);
  const lunas = rows.filter(t => t.status_cucian === 'Diambil').length;
  const promo = rows.filter(t => t.is_promo === 1).length;

  document.getElementById('viewContainer').innerHTML = `
    <div class="print-only text-center mb-3">
      <h2 class="fw-bold mb-0">LAPORAN OPERASIONAL FLASHWASH CAR & BIKE CARE</h2>
      <div class="small">Periode: ${lapAwal} s.d. ${lapAkhir} · Dicetak oleh: ${escapeHtml(session.nama_lengkap)}</div>
      <hr>
    </div>

    <div class="fw-card p-3 mb-3 no-print">
      <form id="formFilterLap" class="row g-2 align-items-end">
        <div class="col-md-3"><label class="form-label small fw-semibold">Tanggal Awal</label><input type="date" id="fAwal" class="form-control form-control-sm" value="${lapAwal}"></div>
        <div class="col-md-3"><label class="form-label small fw-semibold">Tanggal Akhir</label><input type="date" id="fAkhir" class="form-control form-control-sm" value="${lapAkhir}"></div>
        <div class="col-md-2"><button type="submit" class="btn btn-navy btn-sm w-100">Tampilkan</button></div>
        <div class="col-md-2"><button type="button" class="btn btn-success btn-sm w-100" onclick="eksporCsvTrx()">Export CSV</button></div>
        <div class="col-md-2"><button type="button" class="btn btn-amber btn-sm w-100" onclick="window.print()">Cetak / PDF</button></div>
      </form>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-md-4"><div class="fw-card p-3"><div class="small text-muted fw-bold">PENDAPATAN TERVERIFIKASI</div><div class="fs-4 fw-bold">${rupiah(omzet)}</div><div class="small text-muted">Dari ${lunas} transaksi berstatus Diambil</div></div></div>
      <div class="col-md-4"><div class="fw-card p-3"><div class="small text-muted fw-bold">TOTAL ANTREAN TERCATAT</div><div class="fs-4 fw-bold">${rows.length} Unit</div><div class="small text-muted">Periode ${lapAwal} s.d. ${lapAkhir}</div></div></div>
      <div class="col-md-4"><div class="fw-card p-3"><div class="small text-muted fw-bold">PROMO LOYALITAS GRATIS</div><div class="fs-4 fw-bold">${promo}x</div><div class="small text-muted">Program Cuci 5x Gratis 1x</div></div></div>
    </div>

    <div class="fw-card p-3">
      <h2 class="h6 fw-bold mb-3">1. Rekapitulasi Transaksi Pelayanan</h2>
      <div class="table-responsive">
        <table class="table table-bordered table-sm align-middle small mb-0">
          <thead class="table-light"><tr><th>No</th><th>Waktu</th><th>Kode</th><th>Plat / Pelanggan</th><th>Paket Layanan</th><th>Kasir</th><th>Status</th><th>Total Bayar</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((t, idx) => {
              const lay = db.layanan.find(l => l.id_layanan === t.id_layanan);
              const usr = db.users.find(u => u.id_user === t.id_user);
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td>${escapeHtml(t.waktu_masuk)}</td>
                  <td class="fw-bold">${escapeHtml(t.kode_antrean)}</td>
                  <td><strong>${escapeHtml(t.plat_nomor)}</strong><br>${escapeHtml(t.nama_pelanggan)}</td>
                  <td>${lay ? escapeHtml(lay.nama_layanan) : '-'}</td>
                  <td>${usr ? escapeHtml(usr.nama_lengkap) : 'Mandiri'}</td>
                  <td>${t.status_cucian}</td>
                  <td class="fw-bold">${rupiah(t.total_bayar)}</td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="8" class="text-center text-muted py-3">Tidak ada transaksi pada rentang tanggal ini.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="fw-card p-3 mt-3">
      <h2 class="h6 fw-bold mb-3">2. Rekapitulasi Mutasi Inventaris (log_inventaris)</h2>
      <div class="table-responsive">
        <table class="table table-bordered table-sm align-middle small mb-0">
          <thead class="table-light"><tr><th>No</th><th>Tanggal</th><th>Nama Bahan</th><th>Jenis</th><th>Jumlah</th><th>Staf</th><th>Keterangan</th></tr></thead>
          <tbody>
            ${logRows.length ? logRows.map((lg, idx) => {
              const brg = db.inventaris.find(b => b.id_barang === lg.id_barang);
              const usr = db.users.find(u => u.id_user === lg.id_user);
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td>${escapeHtml(lg.tanggal)}</td>
                  <td class="fw-semibold">${brg ? escapeHtml(brg.nama_barang) : '-'}</td>
                  <td>${lg.jenis}</td>
                  <td class="fw-bold">${lg.jumlah} ${brg ? escapeHtml(brg.satuan) : ''}</td>
                  <td>${usr ? escapeHtml(usr.nama_lengkap) : '-'}</td>
                  <td>${escapeHtml(lg.keterangan)}</td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="7" class="text-center text-muted py-3">Tidak ada mutasi inventaris pada rentang tanggal ini.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('formFilterLap').addEventListener('submit', e => {
    e.preventDefault();
    lapAwal = document.getElementById('fAwal').value;
    lapAkhir = document.getElementById('fAkhir').value;
    renderLaporan();
  });
}

renderAll();
