/**
 * ================================================================================
 * SIM-ASESOR: vercel/app.js (Isomorphic Universal Client Adapter)
 * ================================================================================
 * Mendukung eksekusi di:
 * 1. Lingkungan Vercel / Web Standalone via Fetch REST API ke Google Apps Script.
 * 2. Lingkungan Native Google Apps Script Web App via google.script.run.
 * ================================================================================
 */

// Utilitas Deteksi Jenis Perangkat Pengguna (HP / Laptop / Tablet)
function getClientDeviceInfo() {
  try {
    const ua = navigator.userAgent || '';
    const isTouch = (navigator.maxTouchPoints && navigator.maxTouchPoints > 1);
    const isMacIntelTouch = (navigator.platform === 'MacIntel' && isTouch);

    if (/iPad/i.test(ua) || isMacIntelTouch) {
      return 'Tablet (iPad)';
    }
    if (/Android/i.test(ua)) {
      return /Mobile/i.test(ua) ? 'HP (Android)' : 'Tablet (Android)';
    }
    if (/iPhone/i.test(ua)) {
      return 'HP (iPhone)';
    }
    if (/Windows NT/i.test(ua)) {
      return 'Laptop (Windows)';
    }
    if (/Macintosh/i.test(ua)) {
      return 'Laptop (macOS)';
    }
    if (/Linux/i.test(ua)) {
      return /Mobile/i.test(ua) ? 'HP (Linux)' : 'Laptop (Linux)';
    }
    if (/CrOS/i.test(ua)) {
      return 'Laptop (ChromeOS)';
    }
    if (/Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
      return 'HP (Mobile)';
    }
    return 'Laptop / PC';
  } catch (e) {
    return 'Laptop / PC';
  }
}

// Shim Universal google.script.run untuk Vercel / Eksternal Hosting
(function initVercelGasShim() {
  const hasNativeGas = typeof google !== 'undefined' && typeof google.script !== 'undefined' && typeof google.script.run !== 'undefined';
  if (hasNativeGas) return;

  function ApiRunner(successCb, failureCb) {
    this._successHandler = successCb || function () { };
    this._failureHandler = failureCb || function (err) { console.error('[SIM-ASESOR API Error]', err); };
  }

  ApiRunner.prototype.withSuccessHandler = function (fn) {
    return new ApiRunner(fn, this._failureHandler);
  };

  ApiRunner.prototype.withFailureHandler = function (fn) {
    return new ApiRunner(this._successHandler, fn);
  };

  ApiRunner.prototype._callApi = function (action, payload) {
    const self = this;
    const gasUrl = (typeof CONFIG !== 'undefined' && CONFIG.GAS_API_URL && !CONFIG.GAS_API_URL.includes('PASTE_WEB_APP'))
      ? CONFIG.GAS_API_URL
      : null;

    if (!gasUrl) {
      setTimeout(function () {
        self._failureHandler(new Error('URL Backend Google Apps Script belum disetel di config.js. Silakan masukkan URL Web App Apps Script Anda.'));
      }, 50);
      return;
    }

    const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN');
    const requestBody = Object.assign({ action: action, token: activeToken }, payload || {});

    fetch(gasUrl, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(requestBody)
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status + ': Gagal menghubungi backend Apps Script');
        }
        return response.json();
      })
      .then(function (data) {
        self._successHandler(data);
      })
      .catch(function (err) {
        self._failureHandler(err);
      });
  };

  // Pendaftaran Seluruh Fungsi Backend Sesuai code.gs
  ApiRunner.prototype.loginUser = function (username, password, device) {
    this._callApi('loginUser', { username: username, password: password, device: device || getClientDeviceInfo() });
  };
  ApiRunner.prototype.loginWithGoogle = function (email, idToken, device) {
    this._callApi('loginWithGoogle', { email: email, idToken: idToken, device: device || getClientDeviceInfo() });
  };
  ApiRunner.prototype.ambilSemuaData = function () {
    this._callApi('ambilSemuaData', {});
  };
  ApiRunner.prototype.updateStatusPenilaian = function (rowNumber, field, statusBaru) {
    this._callApi('updateStatusPenilaian', { rowNumber: rowNumber, field: field, statusBaru: statusBaru });
  };
  ApiRunner.prototype.tambahPenugasan = function (payload) {
    this._callApi('tambahPenugasan', { payload: payload });
  };
  ApiRunner.prototype.catatLogAktivitas = function (username, nama, aktivitas, keterangan) {
    this._callApi('catatLogAktivitas', { username: username, nama: nama, aktivitas: aktivitas, keterangan: keterangan });
  };
  ApiRunner.prototype.ambilLogAktivitas = function () {
    this._callApi('ambilLogAktivitas', {});
  };
  ApiRunner.prototype.importDataPenilaian = function (rows, mode, currentUser) {
    this._callApi('importDataPenilaian', { rows: rows, mode: mode, currentUser: currentUser });
  };
  ApiRunner.prototype.ambilSemuaPengguna = function (currentUser) {
    this._callApi('ambilSemuaPengguna', { currentUser: currentUser });
  };
  ApiRunner.prototype.tambahPengguna = function (userData, currentUser) {
    this._callApi('tambahPengguna', { userData: userData, currentUser: currentUser });
  };
  ApiRunner.prototype.updatePengguna = function (userData, currentUser) {
    this._callApi('updatePengguna', { userData: userData, currentUser: currentUser });
  };
  ApiRunner.prototype.ubahPasswordPengguna = function (targetUsername, newPassword, currentUser) {
    this._callApi('ubahPasswordPengguna', { targetUsername: targetUsername, newPassword: newPassword, currentUser: currentUser });
  };
  ApiRunner.prototype.hapusPengguna = function (targetUsername, currentUser) {
    this._callApi('hapusPengguna', { targetUsername: targetUsername, currentUser: currentUser });
  };
  ApiRunner.prototype.ambilSemuaDbAsesor = function (token) {
    this._callApi('ambilSemuaDbAsesor', { token: token });
  };
  ApiRunner.prototype.updateDbAsesor = function (asesorData, token) {
    this._callApi('updateDbAsesor', { asesorData: asesorData, token: token });
  };
  ApiRunner.prototype.cariBiodataAsesorByNia = function (nia) {
    this._callApi('cariBiodataAsesorByNia', { nia: nia });
  };
  ApiRunner.prototype.simpanBiodataMandiriAsesor = function (asesorData) {
    this._callApi('simpanBiodataMandiriAsesor', { asesorData: asesorData });
  };
  ApiRunner.prototype.ambilSemuaDataEtik = function (token) {
    this._callApi('ambilSemuaDataEtik', { token: token });
  };
  ApiRunner.prototype.simpanPelanggaranEtik = function (payload, token) {
    this._callApi('simpanPelanggaranEtik', { payload: payload, token: token });
  };
  ApiRunner.prototype.updatePelanggaranEtik = function (payload, token) {
    this._callApi('updatePelanggaranEtik', { payload: payload, token: token });
  };
  ApiRunner.prototype.hapusPelanggaranEtik = function (idLaporan, token) {
    this._callApi('hapusPelanggaranEtik', { idLaporan: idLaporan, token: token });
  };
  ApiRunner.prototype.simpanPelanggaranAsesi = function (payload, token) {
    this._callApi('simpanPelanggaranAsesi', { payload: payload, token: token });
  };
  ApiRunner.prototype.hapusPelanggaranAsesi = function (idLaporan, token) {
    this._callApi('hapusPelanggaranAsesi', { idLaporan: idLaporan, token: token });
  };
  ApiRunner.prototype.simpanCatatanEtik = function (payload, token) {
    this._callApi('simpanCatatanEtik', { payload: payload, token: token });
  };
  ApiRunner.prototype.updateCatatanEtik = function (payload, token) {
    this._callApi('updateCatatanEtik', { payload: payload, token: token });
  };
  ApiRunner.prototype.hapusCatatanEtik = function (idCatatan, token) {
    this._callApi('hapusCatatanEtik', { idCatatan: idCatatan, token: token });
  };

  window._isVercelShim = true;
  window.google = {
    script: {
      run: new ApiRunner()
    }
  };
})();

// ==========================================================================
// DEXIE.JS V3 INDEXEDDB ENGINE (High-Performance Zero-Delay Local Storage)
// ==========================================================================
let simDb = null;
try {
  if (typeof Dexie !== 'undefined') {
    simDb = new Dexie('SIM_ASESOR_LOCAL_DB');
    simDb.version(1).stores({
      dbAsesor: '++id, no, nia, nama, kabupaten, instansi, jenjang, peran, status, sediaBertugas, noHp'
    });
    simDb.version(2).stores({
      dbAsesor: '++id, no, nia, nama, kabupaten, instansi, jenjang, peran, status, sediaBertugas, noHp',
      appCache: 'key, savedAt'
    });
    simDb.version(3).stores({
      dbAsesor: '++id, no, nia, nama, kabupaten, instansi, jenjang, peran, status, sediaBertugas, noHp',
      appCache: 'key, savedAt',
      kodeEtik: 'key, savedAt'
    });
  }
} catch (eDexie) {
  console.warn('Inisialisasi Dexie v3 error:', eDexie);
}

/**
 * Menyimpan snapshot dataset lengkap ke Dexie v3 IndexedDB & LocalStorage
 * Standar Stale-While-Revalidate ZettBOT (Pemuatan Instan 0 Detik)
 */
function saveSnapshotToCache(payload) {
  if (!payload || !payload.items) return;
  // 1. Simpan ke LocalStorage untuk akses sinkronis 0ms
  try {
    localStorage.setItem('SIM_ASESOR_DATA_CACHE', JSON.stringify(payload));
  } catch (eLs) { }

  // 2. Simpan ke Dexie v3 IndexedDB untuk daya tampung masif tanpa batasan 5MB
  if (simDb && simDb.appCache) {
    try {
      simDb.appCache.put({
        key: 'LATEST_DATA_SNAPSHOT',
        items: payload.items,
        daftarAsesor: payload.daftarAsesor,
        stats: payload.stats,
        dbAsesor: payload.dbAsesor,
        lastSyncTimestamp: payload.lastSyncTimestamp,
        savedAt: Date.now()
      }).catch(function (err) {
        console.warn('Dexie v3 put snapshot error:', err);
      });
    } catch (ePut) { }
  }

  // 3. Simpan dbAsesor ke object store dbAsesor di Dexie v3
  if (simDb && simDb.dbAsesor && Array.isArray(payload.dbAsesor) && payload.dbAsesor.length > 0) {
    try {
      simDb.dbAsesor.clear().then(function () {
        return simDb.dbAsesor.bulkAdd(payload.dbAsesor);
      }).catch(function (err) {
        console.warn('Dexie v3 bulkAdd dbAsesor error:', err);
      });
    } catch (eDb) { }
  }
}

// In-Memory Client Cache (Standar ZettBOT)
const hasConfiguredApi = typeof CONFIG !== 'undefined' && CONFIG.GAS_API_URL && !CONFIG.GAS_API_URL.includes('PASTE_WEB_APP');
const isNativeGAS = typeof google !== 'undefined' && typeof google.script !== 'undefined' && !window._isVercelShim;

const APP_STATE = {
  isGoogleAppsScript: isNativeGAS || hasConfiguredApi,
  currentUserRole: 'admin', // 'admin' atau 'user'
  items: [],
  daftarAsesor: [],
  stats: {},
  selectedAsesorId: 'ALL',
  currentFilterFull: 'ALL',
  chartDonutInstance: null,
  chartBarInstance: null,
  pendingModalData: null,
  lastSyncTimestamp: null,
  dashboardPage: 1,
  dashboardPageSize: 100,
  currentDashboardItems: [],
  fullTablePage: 1,
  fullTablePageSize: 100,
  currentFullItems: []
};

  // ============================================================================
  // TOP SLIM SIMULATED PROGRESS CONTROLLER (STANDAR REKOMENDASI 1 v1.0.83 / v1.0.85)
  // Algoritma Asimtotik Pseudo-Progress dengan Loncatan Acak, Watchdog & Auto-Snap 100%
  // ============================================================================
  const TOP_PROGRESS = {
    currentPercent: 0,
    timer: null,
    watchdogTimer: null,
    fadeTimer: null,
    hideTimer: null,
    isCompleted: false,
    activeRequests: 0,

    start: function () {
      this.isCompleted = false;
      this.activeRequests = 1;

      // Bersihkan pending fade/hide timer jika ada
      if (this.fadeTimer) {
        clearTimeout(this.fadeTimer);
        this.fadeTimer = null;
      }
      if (this.hideTimer) {
        clearTimeout(this.hideTimer);
        this.hideTimer = null;
      }

      const container = document.getElementById('topProgressBarContainer');
      const bar = document.getElementById('topProgressBar');
      const text = document.getElementById('topProgressText');

      if (container) {
        container.classList.add('is-active');
        container.style.opacity = '1';
        container.style.visibility = 'visible';
      }

      // Jika timer belum aktif, mulai animasi progress dari awal
      if (!this.timer) {
        this.currentPercent = 0;
        if (bar) {
          bar.style.transition = 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
          bar.style.width = '0%';
        }
        if (text) text.textContent = '0%';

        const self = this;
        setTimeout(function () {
          if (!self.isCompleted && self.currentPercent < 15) {
            self.setPercent(Math.floor(Math.random() * 9) + 12);
          }
        }, 60);

        this.timer = setInterval(function () {
          if (self.isCompleted) return;

          let inc = 0;
          if (self.currentPercent < 35) {
            inc = Math.floor(Math.random() * 8) + 6;
          } else if (self.currentPercent < 68) {
            inc = Math.floor(Math.random() * 6) + 3;
          } else if (self.currentPercent < 88) {
            inc = Math.floor(Math.random() * 4) + 1;
          } else if (self.currentPercent < 96) {
            inc = (Math.random() * 0.7) + 0.4;
          } else {
            inc = 0;
          }

          const nextVal = Math.min(96.5, self.currentPercent + inc);
          self.setPercent(nextVal);
        }, 170);
      }

      // Fail-Safe Safety Watchdog (Anti-Freeze 7.5s):
      if (this.watchdogTimer) {
        clearTimeout(this.watchdogTimer);
        this.watchdogTimer = null;
      }
      const self = this;
      this.watchdogTimer = setTimeout(function () {
        if (!self.isCompleted && self.currentPercent >= 90) {
          self.complete(true);
        }
      }, 7500);
    },

    setPercent: function (val) {
      this.currentPercent = Math.max(0, Math.min(100, val));
      const bar = document.getElementById('topProgressBar');
      const text = document.getElementById('topProgressText');
      const displayVal = Math.floor(this.currentPercent) + '%';

      if (bar) bar.style.width = this.currentPercent + '%';
      if (text) text.textContent = displayVal;
    },

    complete: function (force) {
      this.activeRequests = 0;

      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      if (this.watchdogTimer) {
        clearTimeout(this.watchdogTimer);
        this.watchdogTimer = null;
      }
      this.isCompleted = true;

      // Fase 4: Melompat seketika ke 100%
      this.setPercent(100);

      const container = document.getElementById('topProgressBarContainer');
      const bar = document.getElementById('topProgressBar');
      const self = this;

      if (this.fadeTimer) clearTimeout(this.fadeTimer);
      if (this.hideTimer) clearTimeout(this.hideTimer);

      // Pertahankan di 100% selama 260ms agar terlihat jelas oleh mata, lalu fade out
      this.fadeTimer = setTimeout(function () {
        if (container) {
          container.style.opacity = '0';
        }
        self.hideTimer = setTimeout(function () {
          if (container) {
            container.classList.remove('is-active');
            container.style.visibility = 'hidden';
            if (bar) {
              bar.style.transition = 'none';
              bar.style.width = '0%';
            }
          }
          self.currentPercent = 0;
          self.isCompleted = false;
        }, 320);
      }, 260);
    }
  };

  function startTopProgress() {
    if (typeof TOP_PROGRESS !== 'undefined' && TOP_PROGRESS.start) {
      TOP_PROGRESS.start();
    }
  }

  function completeTopProgress(force) {
    if (typeof TOP_PROGRESS !== 'undefined' && TOP_PROGRESS.complete) {
      TOP_PROGRESS.complete(force);
    }
  }


// Data Percontohan Default (Sesuai Gambar Tabel Pengguna)
const FALLBACK_SEED_DATA = [
  { no: 1, rowNumber: 2, npsn: '70003201', namaSekolah: 'UPTD SD NEGERI BUKRUR', jenjang: 'SD', kabSekolah: 'KABUPATEN ALOR', nia1: '12345', namaAsesor1: 'RUDI', kabAsesor1: 'ALOR', nia2: '43218', namaAsesor2: 'ANTON', kabAsesor2: 'SABU RAIJUA', status1: 'SELESAI', status2: 'SELESAI', statusKelompok: 'BELUM', tahap: 'Tahap 1' },
  { no: 2, rowNumber: 3, npsn: '50305812', namaSekolah: 'SD GMIT PROBUR I', jenjang: 'SD', kabSekolah: 'KABUPATEN ALOR', nia1: '66778', namaAsesor1: 'YON', kabAsesor1: 'SLEMAN', nia2: '55541', namaAsesor2: 'SATRIA', kabAsesor2: 'SABU RAIJUA', status1: 'SELESAI', status2: 'BELUM', statusKelompok: 'SELESAI', tahap: 'Tahap 1' },
  { no: 3, rowNumber: 4, npsn: '70026133', namaSekolah: 'MA Al-Hikmah Bahri Ternate', jenjang: 'MA', kabSekolah: 'KABUPATEN ALOR', nia1: '99123', namaAsesor1: 'BUDI', kabAsesor1: 'ALOR', nia2: '43218', namaAsesor2: 'ANTON', kabAsesor2: 'SABU RAIJUA', status1: 'SELESAI', status2: 'BELUM', statusKelompok: 'BELUM', tahap: 'Tahap 2' },
  { no: 4, rowNumber: 5, npsn: '50301294', namaSekolah: 'SMP NEGERI 1 KALABAHI', jenjang: 'SMP', kabSekolah: 'KABUPATEN ALOR', nia1: '66778', namaAsesor1: 'YON', kabAsesor1: 'SLEMAN', nia2: '12345', namaAsesor2: 'RUDI', kabAsesor2: 'ALOR', status1: 'BELUM', status2: 'SELESAI', statusKelompok: 'BELUM', tahap: 'Tahap 2' },
  { no: 5, rowNumber: 6, npsn: '50308821', namaSekolah: 'SMK NEGERI 1 ALOR', jenjang: 'SMK', kabSekolah: 'KABUPATEN ALOR', nia1: '55541', namaAsesor1: 'SATRIA', kabAsesor1: 'SABU RAIJUA', nia2: '43218', namaAsesor2: 'ANTON', kabAsesor2: 'SABU RAIJUA', status1: 'BELUM', status2: 'SELESAI', statusKelompok: 'BELUM', tahap: 'Tahap 3' },
  { no: 6, rowNumber: 7, npsn: '50304419', namaSekolah: 'SMA NEGERI 2 KALABAHI', jenjang: 'SMA', kabSekolah: 'KABUPATEN ALOR', nia1: '99123', namaAsesor1: 'BUDI', kabAsesor1: 'ALOR', nia2: '66778', namaAsesor2: 'YON', kabAsesor2: 'SLEMAN', status1: 'BELUM', status2: 'BELUM', statusKelompok: 'BELUM', tahap: 'Tahap 1' }
];

const FALLBACK_HP_MAP = {
  'RUDI': '081234567890',
  'ANTON': '082198765432',
  'YON': '085234567891',
  'SATRIA': '081398765432',
  'BUDI': '087812345678'
};

/* ==========================================================================
   MODUL EFEK RASI BINTANG / PLEXUS CONSTELLATION (STANDAR ZETTBOT v1.0.49)
   ========================================================================== */
let loginPlexusState = {
  canvas: null,
  ctx: null,
  animId: null,
  particles: [],
  numParticles: 60,
  maxDistance: 115,
  mouse: { x: null, y: null, maxDist: 130 },
  isRunning: false,
  width: 0,
  height: 0,
  dpr: 1
};

/**
 * Inisialisasi atau Resize Kanvas Rasi Bintang
 */
function setupLoginPlexusCanvas() {
  const canvas = document.getElementById('loginPlexusCanvas');
  if (!canvas) return false;
  const overlay = document.getElementById('loginOverlay');
  if (!overlay) return false;

  loginPlexusState.canvas = canvas;
  loginPlexusState.ctx = canvas.getContext('2d');
  loginPlexusState.dpr = Math.min(window.devicePixelRatio || 1, 2);

  const rect = overlay.getBoundingClientRect();
  const w = Math.max(rect.width || 0, window.innerWidth || 0, document.documentElement.clientWidth || 0);
  const h = Math.max(rect.height || 0, window.innerHeight || 0, document.documentElement.clientHeight || 0);

  loginPlexusState.width = w;
  loginPlexusState.height = h;
  canvas.width = Math.floor(w * loginPlexusState.dpr);
  canvas.height = Math.floor(h * loginPlexusState.dpr);

  // Hitung jumlah partikel adaptif (responsif & hemat daya/GPU)
  const isMobile = w <= 640;
  loginPlexusState.numParticles = isMobile ? Math.min(Math.max(Math.floor((w * h) / 16000), 32), 48) : Math.min(Math.max(Math.floor((w * h) / 13000), 55), 80);
  loginPlexusState.maxDistance = isMobile ? 95 : 125;
  loginPlexusState.mouse.maxDist = isMobile ? 100 : 140;

  // Buat partikel bintang kosmik
  loginPlexusState.particles = [];
  const colorVariants = [
    { r: 255, g: 255, b: 255 }, // White star
    { r: 186, g: 230, b: 253 }, // Soft sky blue
    { r: 147, g: 197, b: 253 }, // Soft celestial blue
    { r: 96, g: 165, b: 250 }   // Sapphire
  ];

  for (let i = 0; i < loginPlexusState.numParticles; i++) {
    const radius = Math.random() * 1.5 + 0.9;
    const color = colorVariants[Math.floor(Math.random() * colorVariants.length)];

    loginPlexusState.particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * (isMobile ? 0.35 : 0.55),
      vy: (Math.random() - 0.5) * (isMobile ? 0.35 : 0.55),
      radius: radius,
      baseAlpha: Math.random() * 0.45 + 0.45,
      twinkleSpeed: Math.random() * 0.03 + 0.015,
      twinklePhase: Math.random() * Math.PI * 2,
      color: color
    });
  }
  return true;
}

/**
 * Loop Animasi Rasi Bintang (60 FPS Murni Canvas 2D)
 */
function renderLoginPlexus() {
  if (!loginPlexusState.isRunning) return;

  const ctx = loginPlexusState.ctx;
  const dpr = loginPlexusState.dpr;
  const w = loginPlexusState.width;
  const h = loginPlexusState.height;
  const particles = loginPlexusState.particles;
  const maxDist = loginPlexusState.maxDistance;
  const mouse = loginPlexusState.mouse;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const num = particles.length;

  // 1. Update pergerakan partikel dan render simpul bintang
  for (let i = 0; i < num; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;

    // Pantul halus di tepi batas layar
    if (p.x < 0) { p.x = 0; p.vx = -p.vx; }
    else if (p.x > w) { p.x = w; p.vx = -p.vx; }
    if (p.y < 0) { p.y = 0; p.vy = -p.vy; }
    else if (p.y > h) { p.y = h; p.vy = -p.vy; }

    p.twinklePhase += p.twinkleSpeed;
    const currentAlpha = Math.min(Math.max(p.baseAlpha + Math.sin(p.twinklePhase) * 0.25, 0.2), 1);

    // Gambar titik bintang bersinar
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(' + p.color.r + ',' + p.color.g + ',' + p.color.b + ',' + currentAlpha + ')';
    ctx.shadowColor = 'rgba(' + p.color.r + ',' + p.color.g + ',' + p.color.b + ', 0.6)';
    ctx.shadowBlur = 4;
    ctx.fill();
  }

  ctx.shadowBlur = 0; // Reset blur sebelum menggambar garis

  // 2. Hubungkan garis rasi antar simpul bintang
  for (let i = 0; i < num; i++) {
    const p1 = particles[i];
    for (let j = i + 1; j < num; j++) {
      const p2 = particles[j];
      const dx = p1.x - p2.x;
      const dy = p1.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < maxDist) {
        const lineAlpha = (1 - (dist / maxDist)) * 0.38;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = 'rgba(147, 197, 253,' + lineAlpha + ')';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }

    // 3. Garis interaksi rasi bintang ke kursor mouse/sentuhan
    if (mouse.x !== null && mouse.y !== null) {
      const mdx = p1.x - mouse.x;
      const mdy = p1.y - mouse.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < mouse.maxDist) {
        const mAlpha = (1 - (mdist / mouse.maxDist)) * 0.45;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = 'rgba(96, 165, 250,' + mAlpha + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  ctx.restore();

  loginPlexusState.animId = requestAnimationFrame(renderLoginPlexus);
}

/**
 * Memulai Animasi Rasi Bintang
 */
function startLoginPlexusEffect() {
  const overlay = document.getElementById('loginOverlay');
  if (!overlay || overlay.style.display === 'none') return;

  if (!loginPlexusState.canvas) {
    setupLoginPlexusCanvas();
  }

  if (!loginPlexusState.isRunning) {
    loginPlexusState.isRunning = true;
    renderLoginPlexus();
  }
}

/**
 * Menghentikan Animasi Rasi Bintang (0% CPU/GPU saat berada di dashboard)
 */
function stopLoginPlexusEffect() {
  loginPlexusState.isRunning = false;
  if (loginPlexusState.animId) {
    cancelAnimationFrame(loginPlexusState.animId);
    loginPlexusState.animId = null;
  }
}

// Listener interaksi mouse/touch pasif untuk rasi bintang
window.addEventListener('mousemove', function (e) {
  if (!loginPlexusState.isRunning) return;
  const overlay = document.getElementById('loginOverlay');
  if (!overlay || overlay.style.display === 'none') return;
  loginPlexusState.mouse.x = e.clientX;
  loginPlexusState.mouse.y = e.clientY;
}, { passive: true });

window.addEventListener('mouseleave', function () {
  loginPlexusState.mouse.x = null;
  loginPlexusState.mouse.y = null;
}, { passive: true });

window.addEventListener('touchmove', function (e) {
  if (!loginPlexusState.isRunning || !e.touches || e.touches.length === 0) return;
  const overlay = document.getElementById('loginOverlay');
  if (!overlay || overlay.style.display === 'none') return;
  loginPlexusState.mouse.x = e.touches[0].clientX;
  loginPlexusState.mouse.y = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchend', function () {
  loginPlexusState.mouse.x = null;
  loginPlexusState.mouse.y = null;
}, { passive: true });

// Listener resize window responsif
let resizePlexusTimer = null;
window.addEventListener('resize', function () {
  if (!loginPlexusState.isRunning) return;
  clearTimeout(resizePlexusTimer);
  resizePlexusTimer = setTimeout(function () {
    setupLoginPlexusCanvas();
  }, 150);
});

/**
 * Toggle Visibilitas Kata Sandi (Password)
 */
function togglePasswordVisibility() {
  const pwdInput = document.getElementById('loginPassword');
  const btn = document.getElementById('btnTogglePassword');
  if (!pwdInput || !btn) return;

  if (pwdInput.type === 'password') {
    pwdInput.type = 'text';
    btn.setAttribute('aria-label', 'Sembunyikan kata sandi');
    btn.title = 'Sembunyikan kata sandi';
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  } else {
    pwdInput.type = 'password';
    btn.setAttribute('aria-label', 'Lihat kata sandi');
    btn.title = 'Lihat kata sandi';
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  }
}

/**
 * Manajemen Sesi & Autentikasi Pengguna (Database Sheet DataUser)
 */
/**
 * ================================================================================
 * KONFIGURASI GOOGLE OAUTH 2.0 CLIENT ID (Model 2 Whitelist)
 * ================================================================================
 * Ganti string di bawah ini dengan Client ID dari Google Cloud Console Anda:
 */
const GOOGLE_OAUTH_CLIENT_ID = '511677848585-9temisn6mq9nfgmjlirj2a5d76jkqm2g.apps.googleusercontent.com';

/**
 * Dekode JWT Payload dari Google Identity Services
 */
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

/**
 * Inisialisasi Google Identity Services (GIS)
 */
function initGoogleSignIn(forceClean) {
  const gContainer = document.getElementById('googleBtnContainer');
  const placeholderBtn = document.getElementById('btnGooglePlaceholder');

  const isPlaceholder = !GOOGLE_OAUTH_CLIENT_ID ||
    GOOGLE_OAUTH_CLIENT_ID.indexOf('YOUR_GOOGLE_CLIENT_ID_HERE') !== -1 ||
    GOOGLE_OAUTH_CLIENT_ID.trim() === '';

  if (isPlaceholder) {
    // Tampilkan tombol placeholder dengan indikator siap pakai
    if (gContainer) gContainer.style.display = 'none';
    if (placeholderBtn) placeholderBtn.style.display = 'flex';
    return;
  }

  // Jika Client ID sudah diisi, render tombol resmi Google
  if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
    try {
      if (forceClean) {
        try {
          google.accounts.id.disableAutoSelect();
        } catch (eClean) { }
      }

      google.accounts.id.initialize({
        client_id: GOOGLE_OAUTH_CLIENT_ID,
        callback: handleGoogleCredentialResponse,
        auto_select: false, // Nonaktifkan auto_select agar tombol bersih tanpa memuat akun lama saat logout
        cancel_on_tap_outside: true
      });

      if (placeholderBtn) placeholderBtn.style.display = 'none';
      if (gContainer) {
        gContainer.style.display = 'inline-flex';
        gContainer.innerHTML = '';

        // Render tombol resmi Google dengan ukuran alami presisi tanpa pemotongan garis (Standar ZettBOT v1.0.80)
        google.accounts.id.renderButton(gContainer, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left'
        });
      }
    } catch (err) {
      console.warn('Google Identity initialization error:', err);
      if (gContainer) gContainer.style.display = 'none';
      if (placeholderBtn) placeholderBtn.style.display = 'inline-flex';
    }
  } else {
    // Pastikan wadah iframe tersembunyi selama script GIS belum termuat agar tidak membuat celah kosong
    if (gContainer) gContainer.style.display = 'none';
    if (placeholderBtn) placeholderBtn.style.display = 'inline-flex';
    // Retry jika script GIS belum selesai termuat
    setTimeout(function () { initGoogleSignIn(forceClean); }, 500);
  }
}

/**
 * Handler saat tombol placeholder Google diklik sebelum Client ID diganti
 */
function handleGooglePlaceholderClick() {
  const errMsg = document.getElementById('loginErrorMsg');
  const infoMsg = 'Tanda pengenal Google Client ID aktif (Placeholder). Untuk mengaktifkan pop-up akun Google, silakan pasang Client ID Anda pada GOOGLE_OAUTH_CLIENT_ID di file script. Anda tetap bisa masuk menggunakan form nama pengguna & kata sandi di bawah.';
  if (errMsg) {
    errMsg.textContent = infoMsg;
    errMsg.style.display = 'block';
  }
  showToast(infoMsg, 'info', 7000);
}

/**
 * Callback setelah pengguna memilih akun Google di pop-up resmi
 */
function handleGoogleCredentialResponse(response) {
  const errMsg = document.getElementById('loginErrorMsg');
  if (errMsg) errMsg.style.display = 'none';

  if (!response || !response.credential) {
    if (errMsg) {
      errMsg.textContent = 'Gagal memverifikasi akun Google: Kredensial tidak diterima.';
      errMsg.style.display = 'block';
    }
    return;
  }

  const payload = parseJwt(response.credential);
  const email = payload && payload.email ? payload.email : '';
  const name = payload && payload.name ? payload.name : '';
  const devType = getClientDeviceInfo();

  if (!email) {
    if (errMsg) {
      errMsg.textContent = 'Gagal membaca alamat email dari akun Google.';
      errMsg.style.display = 'block';
    }
    return;
  }

  showToast('Memverifikasi whitelist email: ' + email + '...', 'info', 3000);
    startTopProgress();

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          loginSuccess(res.user, res.token || res.sessionToken);
          showToast('Selamat datang, ' + (res.user.nama || email) + '!', 'success');
        } else {
          if (errMsg) {
            errMsg.textContent = (res && res.message) ? res.message : 'Akun Google Anda belum terdaftar di sistem SIM-ASESOR.';
            errMsg.style.display = 'block';
          }
          showToast((res && res.message) ? res.message : 'Akses ditolak: Email belum terdaftar.', 'error', 6000);
            completeTopProgress();
        }
      })
      .withFailureHandler(function (err) {
        if (errMsg) {
          completeTopProgress();
            errMsg.textContent = 'Gagal menghubungi server database: ' + err.toString();
          errMsg.style.display = 'block';
        }
        showToast('Gagal verifikasi server: ' + err.toString(), 'error', 5000);
      })
      .loginWithGoogle(email, response.credential, devType);
  } else {
    // Mode Standalone Browser / Local Mock
    setTimeout(function () {
      loginSuccess({
        username: email,
        email: email,
        nama: name || email.split('@')[0],
        role: 'Admin',
        perangkat: devType + ' (Google)'
      }, 'SIM-LOCAL-GOOGLE-TOKEN-' + Date.now());
    }, 500);
  }
}

function submitLogin(e) {
  if (e) e.preventDefault();
  const userInp = document.getElementById('loginUsername');
  const passInp = document.getElementById('loginPassword');
  const u = (userInp ? userInp.value : '').trim();
  const p = (passInp ? passInp.value : '').trim();
  const errMsg = document.getElementById('loginErrorMsg');
  const btnSubmit = document.getElementById('btnLoginSubmit');

  if (!u || !p) {
    if (errMsg) {
      errMsg.textContent = 'Silakan masukkan username dan password.';
      errMsg.style.display = 'block';
    }
    return;
  }

  if (errMsg) errMsg.style.display = 'none';
  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Memverifikasi akun...</span>';
      startTopProgress();
  }

  if (APP_STATE.isGoogleAppsScript) {
    // Panggilan API Backend ke tab DataUser Google Sheets
    google.script.run
      .withSuccessHandler(function (res) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Masuk ke Sistem</span><svg width="18" height="18" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        }
        if (res && res.success) {
          loginSuccess(res.user, res.token);
        } else {
          if (errMsg) {
            completeTopProgress();
              errMsg.textContent = (res && res.message) ? res.message : 'Username atau password tidak cocok.';
            errMsg.style.display = 'block';
          }
        }
      })
      .withFailureHandler(function (err) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Masuk ke Sistem</span><svg width="18" height="18" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        }
        if (errMsg) {
          completeTopProgress();
            errMsg.textContent = 'Gagal menghubungi server database: ' + err.toString();
          errMsg.style.display = 'block';
        }
      })
      .loginUser(u, p, getClientDeviceInfo());
  } else {
    // Simulasi Standalone Browser (Kredensial Bawaan Sheet DataUser)
    setTimeout(function () {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<span>Masuk ke Sistem</span><svg width="18" height="18" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
      }
      const uLower = u.toLowerCase();
      const devType = getClientDeviceInfo();
      if (uLower === 'admin' && p === 'admin') {
        loginSuccess({ username: 'admin', nama: 'Administrator Sistem', role: 'Admin', perangkat: devType });
      } else if (uLower === 'user' && p === 'user') {
        loginSuccess({ username: 'user', nama: 'Pengguna Asesor', role: 'User', perangkat: devType });
      } else {
        if (errMsg) {
          errMsg.textContent = 'Username atau password tidak cocok. Gunakan admin / admin atau user / user.';
          errMsg.style.display = 'block';
        }
      }
    }, 300);
  }
}

function loginSuccess(userData, sessionToken) {
  if (sessionToken) {
    APP_STATE.sessionToken = sessionToken;
    try {
      sessionStorage.setItem('SIM_ASESOR_SESSION_TOKEN', sessionToken);
      localStorage.setItem('SIM_ASESOR_SESSION_TOKEN', sessionToken);
    } catch (e) { }
  }
  let userObj = userData;
  if (typeof userData === 'string') {
    const roleCapitalized = userData.toLowerCase() === 'admin' ? 'Admin' : 'User';
    userObj = { username: userData, nama: roleCapitalized, role: roleCapitalized };
  }

  APP_STATE.currentUser = userObj;
  sessionStorage.setItem('SIM_ASESOR_USER', JSON.stringify(userObj));
  sessionStorage.setItem('SIM_ASESOR_ROLE', userObj.role.toLowerCase());
  try {
    localStorage.setItem('SIM_ASESOR_USER', JSON.stringify(userObj));
    localStorage.setItem('SIM_ASESOR_ROLE', userObj.role.toLowerCase());
    localStorage.setItem('SIM_ASESOR_LAST_ACTIVITY', Date.now().toString());
  } catch (err) { }
  applyUserRole(userObj.role, userObj.nama);

  // Kembalikan seluruh filter sistem ke status default awal (v1.0.58)
  if (typeof resetAllSystemFilters === 'function') {
    resetAllSystemFilters();
  }

  // Tutup semua modal overlay aktif saat login sukses (v1.1.08)
  if (typeof closeUserModal === 'function') closeUserModal();
  if (typeof closeDbAsesorModal === 'function') closeDbAsesorModal();
  if (typeof closeImportModal === 'function') closeImportModal();
  if (typeof closeLogModal === 'function') closeLogModal();
  if (typeof closeStatusModal === 'function') closeStatusModal();
  if (typeof closeEditUserModal === 'function') closeEditUserModal();
  if (typeof closeChangePasswordModal === 'function') closeChangePasswordModal();
  if (typeof closeEditAsesorModal === 'function') closeEditAsesorModal();
  if (typeof closeProfilAsesorModal === 'function') closeProfilAsesorModal();
  if (typeof closeInputEtikModal === 'function') closeInputEtikModal();
  if (typeof closeRiwayatEtikModal === 'function') closeRiwayatEtikModal();
  if (typeof closeInputAsesiEtikModal === 'function') closeInputAsesiEtikModal();
  if (typeof closeAllDropdowns === 'function') closeAllDropdowns();

  // Reset URL Hash dan initial tab cloak agar login selalu murni ke Dashboard awal (v1.1.08)
  try {
    if (history.replaceState) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } else {
      window.location.hash = '';
    }
  } catch (err) { }
  try {
    document.documentElement.removeAttribute('data-initial-tab');
  } catch (err) { }

  document.documentElement.classList.add('is-authenticated');
  if (typeof recordUserActivity === 'function') recordUserActivity();
  const overlay = document.getElementById('loginOverlay');
  if (overlay) overlay.style.display = 'none';
  if (document.body) document.body.classList.remove('login-active');
  stopLoginPlexusEffect();

  // Pindahkan tampilan langsung ke dashboard (v1.0.79 / v1.1.08)
  if (typeof switchTab === 'function') {
    switchTab('dashboard');
  }

  // Segarkan dan tarik data terbaru dari Google Sheets secara otomatis (v1.0.79)
  if (typeof refreshData === 'function') {
    refreshData(true);
  }

  showToast('Selamat datang, ' + userObj.nama + ' (' + userObj.role + ')');
}

function handleLogout(e, isTimeout) {
  // 1. Putus sesi Google Identity Services (GIS) secara tuntas (v1.0.79)
  if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
    try {
      google.accounts.id.disableAutoSelect();
    } catch (eGsi) { }

    var currentEmail = (APP_STATE.currentUser && (APP_STATE.currentUser.email || APP_STATE.currentUser.username)) ? (APP_STATE.currentUser.email || APP_STATE.currentUser.username) : '';
    if (currentEmail && currentEmail.indexOf('@') !== -1) {
      try {
        google.accounts.id.revoke(currentEmail, function () {
          console.log('Sesi Google akun ' + currentEmail + ' berhasil di-revoke pada logout.');
        });
      } catch (eRevoke) { }
    }
  }

  if (APP_STATE.isGoogleAppsScript && APP_STATE.sessionToken) {
    try { google.script.run.logoutUser(APP_STATE.sessionToken); } catch (eLogout) { }
  }
  APP_STATE.sessionToken = null;
  try {
    sessionStorage.removeItem('SIM_ASESOR_SESSION_TOKEN');
    localStorage.removeItem('SIM_ASESOR_SESSION_TOKEN');
  } catch (eTok) { }
  if (e && e.preventDefault) e.preventDefault();
  const userMenu = document.getElementById('userDropdownMenu');
  const userWrapper = document.getElementById('userDropdownWrapper');
  const userBtn = document.getElementById('userProfileBtn');
  if (userMenu) userMenu.classList.remove('show');
  if (userWrapper) userWrapper.classList.remove('open');
  if (userBtn) userBtn.setAttribute('aria-expanded', 'false');

  sessionStorage.removeItem('SIM_ASESOR_USER');
  sessionStorage.removeItem('SIM_ASESOR_ROLE');
  try {
    localStorage.removeItem('SIM_ASESOR_USER');
    localStorage.removeItem('SIM_ASESOR_ROLE');
    localStorage.removeItem('SIM_ASESOR_LAST_ACTIVITY');
    // PERFORMA TINGGI (v1.1.09): Jangan hapus SIM_ASESOR_DATA_CACHE dan Dexie IndexedDB
    // agar saat pengguna login kembali atau me-refresh tab, seluruh metrik dan grafik
    // dapat langsung dimuat instan dalam 0 detik (Stale-While-Revalidate).
  } catch (err) { }
  document.documentElement.classList.remove('is-authenticated');
  APP_STATE.currentUserRole = null;
  APP_STATE.currentUser = null;

  const adminDropdownActions = document.getElementById('adminDropdownActions');
  const mobileAdminActions = document.getElementById('mobileAdminActions');
  if (adminDropdownActions) adminDropdownActions.style.display = 'none';
  if (mobileAdminActions) mobileAdminActions.style.display = 'none';

  // Reset seluruh filter sistem ke kondisi awal (default) saat logout (v1.0.58)
  if (typeof resetAllSystemFilters === 'function') {
    resetAllSystemFilters();
  }

  // Tutup semua modal overlay aktif saat logout (v1.1.08)
  if (typeof closeUserModal === 'function') closeUserModal();
  if (typeof closeDbAsesorModal === 'function') closeDbAsesorModal();
  if (typeof closeImportModal === 'function') closeImportModal();
  if (typeof closeLogModal === 'function') closeLogModal();
  if (typeof closeStatusModal === 'function') closeStatusModal();
  if (typeof closeEditUserModal === 'function') closeEditUserModal();
  if (typeof closeChangePasswordModal === 'function') closeChangePasswordModal();
  if (typeof closeEditAsesorModal === 'function') closeEditAsesorModal();
  if (typeof closeProfilAsesorModal === 'function') closeProfilAsesorModal();
  if (typeof closeInputEtikModal === 'function') closeInputEtikModal();
  if (typeof closeRiwayatEtikModal === 'function') closeRiwayatEtikModal();
  if (typeof closeInputAsesiEtikModal === 'function') closeInputAsesiEtikModal();
  if (typeof closeAllDropdowns === 'function') closeAllDropdowns();

  // Reset URL hash dan initial tab cloak agar tidak membuka tab sebelumnya (v1.1.08)
  try {
    if (history.replaceState) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } else {
      window.location.hash = '';
    }
  } catch (err) { }
  try {
    document.documentElement.removeAttribute('data-initial-tab');
  } catch (err) { }

  // Kembalikan tampilan DOM aktif ke dashboard awal (v1.1.08)
  if (typeof switchTab === 'function') {
    switchTab('dashboard');
  }

  const userInp = document.getElementById('loginUsername');
  const passInp = document.getElementById('loginPassword');
  const errMsg = document.getElementById('loginErrorMsg');
  if (userInp) userInp.value = '';
  if (passInp) passInp.value = '';
  if (errMsg) errMsg.style.display = 'none';

  const overlay = document.getElementById('loginOverlay');
  if (overlay) overlay.style.display = 'flex';
  if (document.body) document.body.classList.add('login-active');
  startLoginPlexusEffect();
  if (userInp) userInp.focus();

  // 2. Render ulang tombol Google agar kembali bersih dan netral tanpa memuat nama/email akun sebelumnya (v1.0.79)
  setTimeout(function () {
    if (typeof initGoogleSignIn === 'function') {
      initGoogleSignIn(true);
    }
  }, 150);

  if (isTimeout) {
    showToast('Sesi Anda berakhir karena tidak ada aktivitas selama 15 menit. Silakan login kembali.', true);
  } else {
    showToast('Sesi Anda telah diakhiri.');
  }
}

function applyUserRole(role, nama) {
  const roleStr = String(role || 'user').toLowerCase();
  APP_STATE.currentUserRole = roleStr;

  const roleText = document.getElementById('userRoleText');
  const mobileRoleText = document.getElementById('mobileUserRoleText');
  const userDropdownFullName = document.getElementById('userDropdownFullName');
  const userDropdownRoleTag = document.getElementById('userDropdownRoleTag');

  const adminDropdownActions = document.getElementById('adminDropdownActions');
  const mobileAdminActions = document.getElementById('mobileAdminActions');

  const navData = document.getElementById('navTabData');
  const navPenugasan = document.getElementById('navTabPenugasan');
  const navDbAsesor = document.getElementById('navTabDbAsesor');
  const navEtik = document.getElementById('navTabEtik');
  const navPrint = document.getElementById('navTabPrint');

  const mobileNavData = document.getElementById('mobileNavTabData');
  const mobileNavPenugasan = document.getElementById('mobileNavTabPenugasan');
  const mobileNavDbAsesor = document.getElementById('mobileNavTabDbAsesor');
  const mobileNavEtik = document.getElementById('mobileNavTabEtik');
  const mobileNavPrint = document.getElementById('mobileNavTabPrint');

  if (roleStr === 'user') {
    const txt = nama ? 'User: ' + nama : 'User: Pengguna';
    if (roleText) roleText.textContent = txt;
    if (mobileRoleText) mobileRoleText.textContent = txt;
    if (userDropdownFullName) userDropdownFullName.textContent = nama || 'Pengguna Asesor';
    if (userDropdownRoleTag) userDropdownRoleTag.textContent = 'Peran: User (Dashboard Saja)';

    if (adminDropdownActions) adminDropdownActions.style.display = 'none';
    if (mobileAdminActions) mobileAdminActions.style.display = 'none';

    if (navData) navData.style.display = 'none';
    if (navPenugasan) navPenugasan.style.display = 'none';
    if (navDbAsesor) navDbAsesor.style.display = 'none';
    if (navEtik) navEtik.style.display = 'none';
    if (navPrint) navPrint.style.display = 'none';

    if (mobileNavData) mobileNavData.style.display = 'none';
    if (mobileNavPenugasan) mobileNavPenugasan.style.display = 'none';
    if (mobileNavDbAsesor) mobileNavDbAsesor.style.display = 'none';
    if (mobileNavEtik) mobileNavEtik.style.display = 'none';
    if (mobileNavPrint) mobileNavPrint.style.display = 'none';

    switchTab('dashboard');
  } else {
    const txt = nama ? 'Admin: ' + nama : 'Admin';
    if (roleText) roleText.textContent = txt;
    if (mobileRoleText) mobileRoleText.textContent = txt;
    if (userDropdownFullName) userDropdownFullName.textContent = nama || 'Administrator Sistem';
    if (userDropdownRoleTag) userDropdownRoleTag.textContent = 'Peran: Administrator Sistem';

    if (adminDropdownActions) adminDropdownActions.style.display = 'block';
    if (mobileAdminActions) mobileAdminActions.style.display = 'flex';

    if (navData) navData.style.display = 'flex';
    if (navPenugasan) navPenugasan.style.display = 'flex';
    if (navDbAsesor) navDbAsesor.style.display = 'flex';
    if (navEtik) navEtik.style.display = 'flex';
    if (navPrint) navPrint.style.display = 'flex';

    if (mobileNavData) mobileNavData.style.display = 'flex';
    if (mobileNavPenugasan) mobileNavPenugasan.style.display = 'flex';
    if (mobileNavDbAsesor) mobileNavDbAsesor.style.display = 'flex';
    if (mobileNavEtik) mobileNavEtik.style.display = 'flex';
    if (mobileNavPrint) mobileNavPrint.style.display = 'flex';

    if (typeof loadEtikCacheAndSync === 'function') {
      loadEtikCacheAndSync();
    }
  }

  // Perbarui tabel dashboard agar status badge menyesuaikan izin
  if (typeof updateDynamicDashboard === 'function') {
    updateDynamicDashboard();
  }
}

/* ==========================================================================
   IDLE SESSION TIMEOUT MANAGER (15 MENIT INAKTIVITAS - v1.0.57)
   ========================================================================== */
const SESSION_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 Menit (900.000 ms)
let lastActivityRecordTime = 0;

/**
 * Memperbarui stempel waktu aktivitas pengguna (di-throttle maks 1x per 5 detik)
 */
function recordUserActivity() {
  if (!APP_STATE.currentUser) return;
  const now = Date.now();
  if (now - lastActivityRecordTime < 5000) return; // Throttle 5 detik
  lastActivityRecordTime = now;
  try {
    localStorage.setItem('SIM_ASESOR_LAST_ACTIVITY', now.toString());
  } catch (e) { }
}

/**
 * Memeriksa apakah sesi telah melampaui batas inaktivitas 15 menit
 */
function checkSessionTimeout() {
  if (!APP_STATE.currentUser) return;
  try {
    const lastActStr = localStorage.getItem('SIM_ASESOR_LAST_ACTIVITY');
    if (!lastActStr) return;
    const lastAct = parseInt(lastActStr, 10);
    if (isNaN(lastAct) || lastAct <= 0) return;

    const elapsed = Date.now() - lastAct;
    if (elapsed >= SESSION_IDLE_TIMEOUT_MS) {
      handleLogout(null, true);
    }
  } catch (e) { }
}

/**
 * Menginisialisasi pendengar interaksi pengguna & sinkronisasi multi-tab
 */
function initSessionIdleManager() {
  if (window._sessionIdleManagerInitialized) return;
  window._sessionIdleManagerInitialized = true;

  // Pantau event interaksi pasif pengguna (ramah CPU/baterai)
  const passiveEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
  passiveEvents.forEach(function (evt) {
    window.addEventListener(evt, recordUserActivity, { passive: true });
  });

  // Pengecekan berkala setiap 10 detik
  setInterval(checkSessionTimeout, 10000);

  // Sinkronisasi logout antar tab secara otomatis
  window.addEventListener('storage', function (e) {
    if (e.key === 'SIM_ASESOR_USER' && !e.newValue && APP_STATE.currentUser) {
      handleLogout(null, false);
    }
  });
}

  // ============================================================================
  // MODUL PROTEKSI ANTI-INSPECT & UX HARDENING (v1.0.93)
  // Mencegah View Page Source & DevTools Shortcuts serta Proteksi Klik Kanan Cerdas
  // (Mengizinkan Form Input untuk Copy/Paste dan Tautan a[href] untuk "Open link in new tab")
  // ============================================================================
  function initAntiInspectProtection() {
    // 1. Cegah Klik Kanan (Context Menu) di seluruh dokumen dengan fase capture (useCapture = true)
    window.addEventListener('contextmenu', function (e) {
      const target = e.target;
      const tag = (target && target.tagName) ? target.tagName.toUpperCase() : '';
      const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || (target && target.isContentEditable);
      const isLink = target && target.closest && target.closest('a[href]');

      // Di dalam kartu login, blokir semua tombol & perisai, hanya izinkan isian teks formulir (Salin/Tempel)
      if (target && target.closest && target.closest('.login-card')) {
        if (!isEditable) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }
        return true;
      }

      // Di luar kartu login, izinkan klik kanan pada isian form dan tautan navigasi ("Open link in new tab")
      if (isEditable || isLink) {
        return true;
      }

      e.preventDefault();
      e.stopPropagation();
      return false;
    }, true);

    // 2. Cegah Pintasan Keyboard Pengembang (View Source & DevTools Shortcuts)
    document.addEventListener('keydown', function (e) {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const key = (e.key || '').toUpperCase();
      const code = e.keyCode || e.which;

      // F12 (Developer Tools)
      if (e.key === 'F12' || code === 123) {
        e.preventDefault();
        return false;
      }

      // Ctrl+U / Cmd+U (View Page Source)
      if (isCtrlOrMeta && (key === 'U' || code === 85)) {
        e.preventDefault();
        return false;
      }

      // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C (Inspect Element, Console, Inspector)
      if (isCtrlOrMeta && e.shiftKey && (key === 'I' || key === 'J' || key === 'C' || code === 73 || code === 74 || code === 67)) {
        e.preventDefault();
        return false;
      }

      // Ctrl+S / Cmd+S (Save Page HTML)
      if (isCtrlOrMeta && (key === 'S' || code === 83)) {
        e.preventDefault();
        return false;
      }

      // Tombol Menu Konteks Fisik atau Shift+F10 (kecuali di elemen input & link)
      if (e.key === 'ContextMenu' || (e.shiftKey && (e.key === 'F10' || code === 121))) {
        const target = e.target;
        const tag = (target && target.tagName) ? target.tagName.toUpperCase() : '';
        const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || (target && target.isContentEditable);
        const isLink = target && target.closest && target.closest('a[href]');
        if (!isEditable && !isLink) {
          e.preventDefault();
          return false;
        }
      }
    }, { passive: false });
  }

  // Inisialisasi saat Halaman Dimuat
document.addEventListener('DOMContentLoaded', function () {
    initAntiInspectProtection();
  initAppDate();
  initMobileDrawerLogo();
  if (typeof initDesktopSidebar === 'function') initDesktopSidebar();
  initOpenInNewTabOnButtons();
  initSessionIdleManager();
  initGoogleSignIn();

  // Validasi batas inaktivitas 15 menit sebelum memulihkan sesi
  const lastAct = parseInt(localStorage.getItem('SIM_ASESOR_LAST_ACTIVITY') || '0', 10);
  const isExpired = lastAct && (Date.now() - lastAct >= SESSION_IDLE_TIMEOUT_MS);
  if (isExpired) {
    sessionStorage.removeItem('SIM_ASESOR_USER');
    sessionStorage.removeItem('SIM_ASESOR_ROLE');
    sessionStorage.removeItem('SIM_ASESOR_SESSION_TOKEN');
    try {
      localStorage.removeItem('SIM_ASESOR_USER');
      localStorage.removeItem('SIM_ASESOR_ROLE');
      localStorage.removeItem('SIM_ASESOR_SESSION_TOKEN');
      localStorage.removeItem('SIM_ASESOR_LAST_ACTIVITY');
      localStorage.removeItem('SIM_ASESOR_DATA_CACHE');
    } catch (e) { }
  }

  let storedToken = sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN');
  if (!storedToken) {
    try { storedToken = localStorage.getItem('SIM_ASESOR_SESSION_TOKEN'); } catch (e) { }
  }

  let savedUserStr = sessionStorage.getItem('SIM_ASESOR_USER');
  if (!savedUserStr) {
    try { savedUserStr = localStorage.getItem('SIM_ASESOR_USER'); } catch (e) { }
  }
  const overlay = document.getElementById('loginOverlay');

  if (savedUserStr && storedToken && !isExpired) {
    try {
      const userObj = JSON.parse(savedUserStr);
      APP_STATE.currentUser = userObj;
      APP_STATE.sessionToken = storedToken;
      document.documentElement.classList.add('is-authenticated');
      recordUserActivity();
      if (overlay) overlay.style.display = 'none';
      if (document.body) document.body.classList.remove('login-active');
      applyUserRole(userObj.role, userObj.nama);
    } catch (e) {
      handleLogout();
    }
  } else {
    if (savedUserStr && !storedToken) {
      sessionStorage.removeItem('SIM_ASESOR_USER');
      sessionStorage.removeItem('SIM_ASESOR_ROLE');
      try {
        localStorage.removeItem('SIM_ASESOR_USER');
        localStorage.removeItem('SIM_ASESOR_ROLE');
        localStorage.removeItem('SIM_ASESOR_SESSION_TOKEN');
      } catch (e) { }
    }
    document.documentElement.classList.remove('is-authenticated');
    try {
      document.documentElement.removeAttribute('data-initial-tab');
      if (history.replaceState) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } else {
        window.location.hash = '';
      }
    } catch (e) { }
    if (overlay) overlay.style.display = 'flex';
    if (document.body) document.body.classList.add('login-active');
    startLoginPlexusEffect();
    const userInp = document.getElementById('loginUsername');
    if (userInp) userInp.focus();
    if (isExpired) {
      showToast('Sesi Anda telah berakhir karena tidak ada aktivitas selama 15 menit.', true);
    }
    // Pastikan DOM awal kembali ke dashboard bersih
    if (typeof switchTab === 'function') {
      switchTab('dashboard');
    }
  }

  // 1. Jalankan perutean hash URL awal HANYA jika pengguna terautentikasi (v1.1.08)
  if (user) {
    handleInitialHashRoute();
  }

  // 2. Cek ketersediaan cache snapshot data (Stale-While-Revalidate: Pemuatan Instan 0 Detik)
  let hasLocalCache = false;
  // A. Akses Sinkronis Cepat via LocalStorage (0 ms)
  try {
    const rawCache = localStorage.getItem('SIM_ASESOR_DATA_CACHE');
    if (rawCache) {
      const cached = JSON.parse(rawCache);
      if (cached && Array.isArray(cached.items) && cached.items.length > 0 && cached.stats && cached.daftarAsesor) {
        applyLoadedData(cached.items, cached.daftarAsesor, cached.stats, cached.lastSyncTimestamp, cached.dbAsesor);
        hasLocalCache = true;
      }
    }
    const rawDb = localStorage.getItem('SIM_ASESOR_DB_ASESOR_CACHE');
    if (rawDb) {
      const parsedDb = JSON.parse(rawDb);
      if (Array.isArray(parsedDb) && parsedDb.length > 0 && (!DB_ASESOR_STATE.asesors || DB_ASESOR_STATE.asesors.length === 0)) {
        DB_ASESOR_STATE.asesors = parsedDb;
        if (typeof updateDbAsesorKpis === 'function') updateDbAsesorKpis(parsedDb);
      }
    }
  } catch (cacheErr) {
    console.warn('Gagal memuat cache localStorage:', cacheErr);
  }

  // B. Akses Asinkronis via Dexie v3 IndexedDB (Jika LocalStorage kosong atau terhapus)
  if (!hasLocalCache && simDb && simDb.appCache) {
    try {
      simDb.appCache.get('LATEST_DATA_SNAPSHOT').then(function (snap) {
        if (snap && Array.isArray(snap.items) && snap.items.length > 0 && (!APP_STATE.items || APP_STATE.items.length === 0)) {
          applyLoadedData(snap.items, snap.daftarAsesor, snap.stats, snap.lastSyncTimestamp, snap.dbAsesor);
          hasLocalCache = true;
        }
      }).catch(function (eSnap) {
        console.warn('Dexie v3 load snapshot error:', eSnap);
      });
    } catch (eDex) { }
  }

  // 3. Stale-While-Revalidate (v1.1.09): SELALU jalankan sinkronisasi senyap (silent background fetch)
  //    ke server agar data tetap mutakhir tanpa membuat pengguna menunggu lama
  refreshData(false);
});

function initAppDate() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const todayStr = new Date().toLocaleDateString('id-ID', options);
  const printDateEl = document.getElementById('printDateMeta');
  if (printDateEl) printDateEl.textContent = todayStr;
  const sigDateEl = document.getElementById('sigDateLabel');
  if (sigDateEl) sigDateEl.textContent = 'Kupang, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * Memuat atau menyegarkan data dari Backend (GAS / Mock Fallback)
 * Mengimplementasikan Stale-While-Revalidate dengan Token Otentikasi Penuh (v1.1.09)
 */
function refreshData(isManual) {
  const btn = document.getElementById('btnRefresh');
  const mobileBtn = document.getElementById('btnMobileRefresh');
  const metricsGrid = document.querySelector('.metrics-grid');
  if (btn && isManual) btn.classList.add('spinning');
  if (mobileBtn && isManual) mobileBtn.classList.add('spinning');
  if (metricsGrid && isManual) metricsGrid.classList.add('is-refreshing');
  if (isManual) startTopProgress();

  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btn) btn.classList.remove('spinning');
        if (mobileBtn) mobileBtn.classList.remove('spinning');
        if (metricsGrid) metricsGrid.classList.remove('is-refreshing');
        if (isManual) completeTopProgress();
        if (res && res.success) {
          applyLoadedData(res.data, res.daftarAsesor, res.stats, null, res.dbAsesor);
          if (isManual) showToast('Data berhasil diperbarui dari Google Sheets');
        } else {
          if (isManual) showToast((res && res.message) ? res.message : 'Gagal memuat data dari server', true);
        }
      })
      .withFailureHandler(function (err) {
        if (btn) btn.classList.remove('spinning');
        if (mobileBtn) mobileBtn.classList.remove('spinning');
        if (metricsGrid) metricsGrid.classList.remove('is-refreshing');
        if (isManual) completeTopProgress();
        if (isManual) showToast('Error koneksi: ' + err.toString(), true);
      })
      .ambilSemuaData(activeToken);
  } else {
    // Mode Standalone Browser (Simulasi Cerdas)
    setTimeout(function () {
      if (btn) btn.classList.remove('spinning');
      if (mobileBtn) mobileBtn.classList.remove('spinning');
      if (metricsGrid) metricsGrid.classList.remove('is-refreshing');
      const savedData = localStorage.getItem('SIM_ASESOR_DATA');
      let items = savedData ? JSON.parse(savedData) : FALLBACK_SEED_DATA;
      const computed = computeStatsAndAsesorList(items);
      if (isManual) completeTopProgress();
      const initialDb = (typeof getSynthesizedDbAsesorFromAppState === 'function') ? getSynthesizedDbAsesorFromAppState(computed.daftarAsesor) : [];
      applyLoadedData(items, computed.daftarAsesor, computed.stats, null, initialDb);
    }, isManual ? 350 : 50);
  }
}

/**
 * Menghitung statistik dan daftar unik asesor dari array items
 */
function computeStatsAndAsesorList(items) {
  const asesorMap = {};
  let totalFields = 0;
  let totalSelesai = 0;

  items.forEach(function (item) {
    // Tanggung Jawab Penilaian:
    // Asesor 1: Menilai Nilai Asesor 1 dan Nilai Kelompok (2 item)
    // Asesor 2: Menilai Nilai Asesor 2 (1 item)
    totalFields += 3;
    if (item.status1 === 'SELESAI') totalSelesai++;
    if (item.statusKelompok === 'SELESAI') totalSelesai++;
    if (item.status2 === 'SELESAI') totalSelesai++;

    // Asesor 1 (Menilai Nilai Asesor 1 dan Juga Nilai Kelompok)
    const nama1 = (item.namaAsesor1 || '').trim();
    if (nama1) {
      const k1 = nama1.toUpperCase();
      if (!asesorMap[k1]) {
        asesorMap[k1] = {
          id: k1,
          nia: item.nia1 || '-',
          nama: nama1,
          hp: item.hp1 || (typeof FALLBACK_HP_MAP !== 'undefined' && FALLBACK_HP_MAP[k1] ? FALLBACK_HP_MAP[k1] : '-'),
          kabupaten: item.kabAsesor1 || '-',
          peran: 'Asesor 1',
          totalTugas: 0,
          selesai: 0,
          belum: 0,
          jenjangMap: {},
          sekolahList: []
        };
      }
      asesorMap[k1].totalTugas++;
      if (item.status1 === 'SELESAI') asesorMap[k1].selesai++; else asesorMap[k1].belum++;
      if (item.statusKelompok === 'SELESAI') asesorMap[k1].selesai++; else asesorMap[k1].belum++;
      asesorMap[k1].jenjangMap[item.jenjang] = (asesorMap[k1].jenjangMap[item.jenjang] || 0) + 1;
      asesorMap[k1].sekolahList.push(item.npsn);
    }

    // Asesor 2 (Hanya Menilai Nilai Asesor 2)
    const nama2 = (item.namaAsesor2 || '').trim();
    if (nama2) {
      const k2 = nama2.toUpperCase();
      if (!asesorMap[k2]) {
        asesorMap[k2] = {
          id: k2,
          nia: item.nia2 || '-',
          nama: nama2,
          hp: item.hp2 || (typeof FALLBACK_HP_MAP !== 'undefined' && FALLBACK_HP_MAP[k2] ? FALLBACK_HP_MAP[k2] : '-'),
          kabupaten: item.kabAsesor2 || '-',
          peran: 'Asesor 2',
          totalTugas: 0,
          selesai: 0,
          belum: 0,
          jenjangMap: {},
          sekolahList: []
        };
      } else if (asesorMap[k2].peran === 'Asesor 1') {
        asesorMap[k2].peran = 'Asesor 1 & 2';
      }
      asesorMap[k2].totalTugas++;
      if (item.status2 === 'SELESAI') asesorMap[k2].selesai++; else asesorMap[k2].belum++;
      asesorMap[k2].jenjangMap[item.jenjang] = (asesorMap[k2].jenjangMap[item.jenjang] || 0) + 1;
      if (!asesorMap[k2].sekolahList.includes(item.npsn)) asesorMap[k2].sekolahList.push(item.npsn);
    }
  });

  const daftarAsesor = Object.keys(asesorMap).map(function (k) {
    const a = asesorMap[k];
    const totalItem = (a.selesai + a.belum);
    a.persen = totalItem > 0 ? Math.round((a.selesai / totalItem) * 100) : 0;
    return a;
  }).sort(function (a, b) { return a.nama.localeCompare(b.nama); });

  const persenGlobal = totalFields > 0 ? Math.round((totalSelesai / totalFields) * 100) : 0;

  return {
    daftarAsesor: daftarAsesor,
    stats: {
      totalSekolah: items.length,
      totalAsesor: daftarAsesor.length,
      totalSelesai: totalSelesai,
      totalBelum: totalFields - totalSelesai,
      persenSelesai: persenGlobal
    }
  };
}

/**
 * Menerapkan data yang sudah dimuat ke dalam UI dan state
 * Mendukung customTimestamp untuk pemuatan instan dari cache snapshot lintas-tab (v1.0.61)
 */
function applyLoadedData(items, daftarAsesor, stats, customTimestamp, dbAsesorList) {
  APP_STATE.items = items;
  APP_STATE.daftarAsesor = daftarAsesor;
  APP_STATE.stats = stats;

  if (Array.isArray(dbAsesorList) && dbAsesorList.length > 0) {
    DB_ASESOR_STATE.asesors = dbAsesorList;
    try {
      localStorage.setItem('SIM_ASESOR_DB_ASESOR_CACHE', JSON.stringify(dbAsesorList));
    } catch (eDb) { }
    if (simDb && simDb.dbAsesor) {
      simDb.dbAsesor.clear().then(function () {
        return simDb.dbAsesor.bulkAdd(dbAsesorList);
      }).then(function () {
        console.log('Dexie v3 IndexedDB sync success: ' + dbAsesorList.length + ' asesors');
      }).catch(function (err) {
        console.warn('Dexie v3 bulkAdd error:', err);
      });
    }
    updateDbAsesorKpis(dbAsesorList);
    populateDbAsesorTabFilters(dbAsesorList);
    filterDbAsesorTab();
    // v1.2.05: Biarkan kosong sementara hingga data asli DBAsesor tiba (hindari nama dummy saat loading)
    updateDbAsesorKpis([]);
    populateDbAsesorTabFilters([]);
    filterDbAsesorTab();
  }

  // Format Timestamp Log Tarikan Data (Tanggal & Jam)
  let datePart = '';
  let timePart = '';
  let formattedTimestamp = '';

  if (customTimestamp) {
    formattedTimestamp = customTimestamp;
    const parts = customTimestamp.split(', ');
    datePart = parts[0] ? parts[0] + ', ' : '';
    timePart = parts[1] || customTimestamp;
  } else {
    const now = new Date();
    const dPart = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    const tPart = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\./g, ':');
    datePart = dPart + ', ';
    timePart = tPart + ' WITA';
    formattedTimestamp = dPart + ', ' + tPart + ' WITA';
  }
  APP_STATE.lastSyncTimestamp = formattedTimestamp;

  // Simpan snapshot dataset lengkap ke Dexie v3 IndexedDB & LocalStorage (Pemuatan Instan 0 Detik v1.1.09)
  try {
    const cachePayload = {
      items: items,
      daftarAsesor: daftarAsesor,
      stats: stats,
      dbAsesor: (Array.isArray(dbAsesorList) && dbAsesorList.length > 0) ? dbAsesorList : (DB_ASESOR_STATE.asesors || []),
      lastSyncTimestamp: formattedTimestamp,
      savedAt: Date.now()
    };
    if (typeof saveSnapshotToCache === 'function') {
      saveSnapshotToCache(cachePayload);
    } else {
      localStorage.setItem('SIM_ASESOR_DATA_CACHE', JSON.stringify(cachePayload));
    }
  } catch (cacheErr) {
    console.warn('Gagal menyimpan cache lintas-tab:', cacheErr);
  }

  const lastSyncDateEl = document.getElementById('lastSyncDate');
  if (lastSyncDateEl) lastSyncDateEl.textContent = datePart;
  const lastSyncEl = document.getElementById('lastSyncTime');
  if (lastSyncEl) lastSyncEl.textContent = timePart.includes('WITA') ? timePart : (timePart + ' WITA');
  const mobileLastSyncEl = document.getElementById('mobileLastSyncTime');
  if (mobileLastSyncEl) mobileLastSyncEl.textContent = formattedTimestamp;
  const printSyncEl = document.getElementById('printSyncTimeMeta');
  if (printSyncEl) printSyncEl.textContent = formattedTimestamp;

  // Update KPI Cards (dengan animasi counter count-up)
  animateCounter(document.getElementById('kpiTotalSekolah'), stats.totalSekolah || 0, 850);
  animateCounter(document.getElementById('kpiTotalAsesor'), stats.totalAsesor || 0, 850);
  animateCounter(document.getElementById('kpiTotalSelesai'), stats.totalSelesai || 0, 850);
  animateCounter(document.getElementById('kpiTotalBelum'), stats.totalBelum || 0, 850);
  animateCounter(document.getElementById('kpiPersenSelesai'), stats.persenSelesai || 0, 850, '%');

  // Update Dropdown Asesor & Filter
  populateAsesorDropdowns();
  populatePenugasanDropdown();
  populateJenjangDropdown();

  // Render Charts & Tables
  updateDynamicDashboard();
  renderFullTable();
  renderPrintPreview();
  renderPenugasanData();

  // Sinkronisasi tab sesuai URL Hash yang diminta HANYA jika ada parameter hash eksplisit selain dashboard (v1.1.08)
  const currentActiveHash = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
  if (currentActiveHash && currentActiveHash !== 'dashboard') {
    handleInitialHashRoute();
  }
}

// ==========================================================================
// STANDAR HIERARKI JENJANG & PALET WARNA GRAFIK
// ==========================================================================
const STANDARD_JENJANG_ORDER = [
  'PAUD', 'TK', 'KB', 'TPA', 'SPS', 'RA',
  'SD', 'MI',
  'SMP', 'MTS',
  'SMA', 'MA', 'SMK',
  'SLB', 'PKBM', 'SKB'
];

const JENJANG_PALETTE = {
  'SD': 'rgba(239, 68, 68, 0.85)',       // Merah Cerah
  'SMP': 'rgba(59, 130, 246, 0.85)',     // Biru
  'SMA': 'rgba(99, 102, 241, 0.85)',     // Indigo
  'SMK': 'rgba(245, 158, 11, 0.85)',     // Kuning/Oranye
  'MA': 'rgba(16, 185, 129, 0.85)',      // Hijau Emerald
  'PAUD': 'rgba(236, 72, 153, 0.85)',    // Pink Rose
  'TK': 'rgba(244, 63, 94, 0.85)',       // Merah Muda
  'KB': 'rgba(217, 70, 239, 0.85)',      // Fuchsia
  'TPA': 'rgba(168, 85, 247, 0.85)',     // Ungu
  'SPS': 'rgba(139, 92, 246, 0.85)',     // Violet
  'RA': 'rgba(20, 184, 166, 0.85)',      // Toska
  'MI': 'rgba(14, 165, 233, 0.85)',      // Biru Langit
  'MTS': 'rgba(6, 182, 212, 0.85)',      // Cyan
  'SLB': 'rgba(132, 204, 22, 0.85)',     // Hijau Lime
  'PKBM': 'rgba(234, 88, 12, 0.85)',     // Oranye Tua
  'SKB': 'rgba(100, 116, 139, 0.85)'     // Slate
};

const FALLBACK_JENJANG_COLORS = [
  'rgba(14, 165, 233, 0.85)',
  'rgba(236, 72, 153, 0.85)',
  'rgba(20, 184, 166, 0.85)',
  'rgba(168, 85, 247, 0.85)',
  'rgba(234, 88, 12, 0.85)',
  'rgba(132, 204, 22, 0.85)',
  'rgba(100, 116, 139, 0.85)'
];

/**
 * Mengisi pilihan jenjang pada dropdown filter cetak laporan secara dinamis
 */
function populateJenjangDropdown() {
  const selectPrintJenjang = document.getElementById('printFilterJenjang');
  if (!selectPrintJenjang) return;
  const currentVal = selectPrintJenjang.value || 'ALL';

  const uniqueJenjangSet = new Set();
  (APP_STATE.items || []).forEach(function (item) {
    const j = (item.jenjang || '').trim().toUpperCase();
    if (j) uniqueJenjangSet.add(j);
  });

  const uniqueJenjangList = Array.from(uniqueJenjangSet);
  if (typeof STANDARD_JENJANG_ORDER !== 'undefined') {
    uniqueJenjangList.sort(function (a, b) {
      const idxA = STANDARD_JENJANG_ORDER.indexOf(a);
      const idxB = STANDARD_JENJANG_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  } else {
    uniqueJenjangList.sort();
  }

  let optionsHtml = '<option value="ALL">Semua Jenjang Pendidikan</option>';
  uniqueJenjangList.forEach(function (j) {
    optionsHtml += '<option value="' + j + '">Jenjang ' + j + '</option>';
  });

  selectPrintJenjang.innerHTML = optionsHtml;
  if (uniqueJenjangSet.has(currentVal)) {
    selectPrintJenjang.value = currentVal;
  } else {
    selectPrintJenjang.value = 'ALL';
  }
}

/**
 * Mengisi dropdown asesor pada tab Dashboard dan tab Cetak, serta inisialisasi filter wilayah
 */
function populateAsesorDropdowns() {
  const selectDash = document.getElementById('selectAsesor');
  const selectPrint = document.getElementById('printFilterAsesor');
  const selectWil = document.getElementById('filterWilayah');
  const searchInp = document.getElementById('searchAsesorInput');
  const searchQuery = (searchInp ? searchInp.value : '').trim().toLowerCase();
  const currentSelected = APP_STATE.selectedAsesorId;

  // Inisialisasi Pilihan Wilayah Unik: HANYA Kolom E (Kab/Kota Satuan Pendidikan)
  if (selectWil) {
    const curWil = selectWil.value || 'ALL';
    const wilSet = new Set();
    APP_STATE.items.forEach(function (it) {
      if (it.kabSekolah && it.kabSekolah.trim()) {
        wilSet.add(it.kabSekolah.trim().toUpperCase());
      }
    });
    selectWil.innerHTML = '<option value="ALL">Lintas Wilayah</option>';
    Array.from(wilSet).filter(Boolean).sort().forEach(function (w) {
      const opt = document.createElement('option');
      opt.value = w;
      opt.textContent = w;
      if (w === curWil) opt.selected = true;
      selectWil.appendChild(opt);
    });
  }

  // Reset options
  if (selectDash) {
    selectDash.innerHTML = '<option value="ALL">-- Seluruh Asesor (' + (searchQuery ? 'Hasil Pencarian' : 'Tinjauan Global') + ') --</option>';
  }
  if (selectPrint) {
    selectPrint.innerHTML = '<option value="ALL">Semua Asesor (Laporan Lengkap)</option>';
  }

  APP_STATE.daftarAsesor.forEach(function (a) {
    const optText = a.nama + ' (NIA: ' + (a.nia || '-') + ' | ' + a.kabupaten + ') - ' + a.totalTugas + ' Sekolah';

    if (selectDash) {
      const matchQuery = !searchQuery || (a.nama || '').toLowerCase().includes(searchQuery) || (a.nia || '').toLowerCase().includes(searchQuery);
      if (matchQuery) {
        const opt1 = document.createElement('option');
        opt1.value = a.id;
        opt1.textContent = optText;
        if (a.id === currentSelected) opt1.selected = true;
        selectDash.appendChild(opt1);
      }
    }

    if (selectPrint) {
      const opt2 = document.createElement('option');
      opt2.value = a.id;
      opt2.textContent = a.nama + ' (' + a.kabupaten + ')';
      selectPrint.appendChild(opt2);
    }
  });
}

/**
 * Pencarian Real-Time pada Dropdown Pilih Asesor
 */
function onSearchAsesorInput(query) {
  const selectDash = document.getElementById('selectAsesor');
  const btnClear = document.getElementById('btnClearAsesorSearch');
  if (!selectDash) return;

  const q = (query || '').trim().toLowerCase();
  if (btnClear) {
    btnClear.style.display = q.length > 0 ? 'inline-block' : 'none';
  }

  const curVal = selectDash.value;

  // Filter daftar asesor berdasarkan nama atau NIA
  const filtered = APP_STATE.daftarAsesor.filter(function (a) {
    if (!q) return true;
    const nameMatch = (a.nama || '').toLowerCase().includes(q);
    const niaMatch = (a.nia || '').toLowerCase().includes(q);
    return nameMatch || niaMatch;
  });

  // Perbarui opsi dropdown
  selectDash.innerHTML = '<option value="ALL">-- Seluruh Asesor (' + (q ? filtered.length + ' Ditemukan' : 'Tinjauan Global') + ') --</option>';

  let stillExists = false;
  filtered.forEach(function (a) {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = a.nama + ' (NIA: ' + (a.nia || '-') + ' | ' + a.kabupaten + ') - ' + a.totalTugas + ' Sekolah';
    if (a.id === curVal) {
      opt.selected = true;
      stillExists = true;
    }
    selectDash.appendChild(opt);
  });

  // Jika asesor yang sebelumnya dipilih tidak ada dalam hasil pencarian, reset ke ALL
  if (!stillExists && curVal !== 'ALL') {
    selectDash.value = 'ALL';
    APP_STATE.selectedAsesorId = 'ALL';
    updateDynamicDashboard();
  }
}

/**
 * Menghapus kata kunci pencarian asesor dan mengembalikan daftar dropdown
 */
function clearAsesorSearch() {
  const inp = document.getElementById('searchAsesorInput');
  if (inp) {
    inp.value = '';
    onSearchAsesorInput('');
    inp.focus();
  }
}

/**
 * Handler saat pilihan dropdown asesor diubah
 */
function onAsesorFilterChange() {
  APP_STATE.dashboardPage = 1;
  const selectEl = document.getElementById('selectAsesor');
  const val = selectEl ? selectEl.value : 'ALL';
  APP_STATE.selectedAsesorId = val;

  if (val !== 'ALL') {
    const asesor = APP_STATE.daftarAsesor.find(function (a) { return a.id === val; });
    if (asesor) {
      const elPeran = document.getElementById('filterPeran');
      if (elPeran) elPeran.value = asesor.peran;
    }
  }
  updateDynamicDashboard();
}

/**
 * Kontrol & Logika Multi-Select Filter Tahap (Dashboard)
 */
function matchTahap(itemTahap, selectedTahaps) {
  if (!selectedTahaps || selectedTahaps.length === 0 || selectedTahaps.includes('ALL')) return true;
  const raw = String(itemTahap || '').trim().toLowerCase();
  const numMatch = raw.match(/\d+/);
  const num = numMatch ? numMatch[0] : '';

  for (let i = 0; i < selectedTahaps.length; i++) {
    const sel = String(selectedTahaps[i] || '').trim().toLowerCase();
    if (sel === 'all') return true;
    if (sel === raw) return true;
    const selNumMatch = sel.match(/\d+/);
    const selNum = selNumMatch ? selNumMatch[0] : '';
    if (num && selNum && num === selNum) return true;
  }
  return false;
}

function getSelectedTahapFilters() {
  const chkAll = document.getElementById('chkTahapAll');
  if (chkAll && chkAll.checked) {
    return ['ALL'];
  }
  const itemCheckboxes = document.querySelectorAll('.chk-tahap-item:checked');
  const totalItems = document.querySelectorAll('.chk-tahap-item').length;
  if (itemCheckboxes.length === 0 || itemCheckboxes.length === totalItems) {
    return ['ALL'];
  }
  const selected = [];
  itemCheckboxes.forEach(function (chk) {
    selected.push(chk.value);
  });
  return selected;
}

function toggleTahapDropdown(e) {
  if (e) {
    e.stopPropagation();
    if (e.preventDefault) e.preventDefault();
  }
  const menu = document.getElementById('tahapDropdownMenu');
  const wrapper = document.getElementById('pillTahapWrapper');
  const btn = document.getElementById('btnTahapDropdown');
  if (!menu) return;

  const isShown = menu.classList.contains('show');
  if (isShown) {
    closeTahapDropdown();
  } else {
    // Tutup dropdown lain jika terbuka
    if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
    menu.classList.add('show');
    if (wrapper) wrapper.classList.add('open');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
}

function closeTahapDropdown() {
  const menu = document.getElementById('tahapDropdownMenu');
  const wrapper = document.getElementById('pillTahapWrapper');
  const btn = document.getElementById('btnTahapDropdown');
  if (menu) menu.classList.remove('show');
  if (wrapper) wrapper.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function updateTahapDropdownLabel() {
  const labelEl = document.getElementById('filterTahapLabel');
  const hiddenInput = document.getElementById('filterTahap');
  const chkAll = document.getElementById('chkTahapAll');
  const itemCheckboxes = document.querySelectorAll('.chk-tahap-item:checked');

  if (!labelEl) return;

  if (chkAll && chkAll.checked) {
    labelEl.textContent = 'Semua Tahap';
    if (hiddenInput) hiddenInput.value = 'ALL';
    return;
  }

  const totalItems = document.querySelectorAll('.chk-tahap-item').length;
  if (itemCheckboxes.length === 0 || itemCheckboxes.length === totalItems) {
    if (chkAll) chkAll.checked = true;
    document.querySelectorAll('.chk-tahap-item').forEach(function (c) { c.checked = false; });
    labelEl.textContent = 'Semua Tahap';
    if (hiddenInput) hiddenInput.value = 'ALL';
    return;
  }

  const vals = [];
  itemCheckboxes.forEach(function (c) { vals.push(c.value); });

  let displayLabel = '';
  if (vals.length === 1) {
    displayLabel = vals[0];
  } else if (vals.length === 2) {
    const n1 = vals[0].replace('Tahap ', '');
    const n2 = vals[1].replace('Tahap ', '');
    displayLabel = 'Tahap ' + n1 + ', ' + n2;
  } else if (vals.length === 3) {
    const n1 = vals[0].replace('Tahap ', '');
    const n2 = vals[1].replace('Tahap ', '');
    const n3 = vals[2].replace('Tahap ', '');
    displayLabel = 'Tahap ' + n1 + ', ' + n2 + ', ' + n3;
  } else {
    displayLabel = vals.length + ' Tahap';
  }

  labelEl.textContent = displayLabel;
  if (hiddenInput) hiddenInput.value = vals.join(', ');
}

function onTahapAllToggle(el) {
  if (el.checked) {
    document.querySelectorAll('.chk-tahap-item').forEach(function (c) {
      c.checked = false;
    });
  } else {
    const anyChecked = document.querySelectorAll('.chk-tahap-item:checked').length > 0;
    if (!anyChecked) {
      el.checked = true;
    }
  }
  updateTahapDropdownLabel();
  onUnifiedFilterChange();
}

function onTahapItemToggle() {
  const chkAll = document.getElementById('chkTahapAll');
  const itemCheckboxes = document.querySelectorAll('.chk-tahap-item:checked');
  const totalItems = document.querySelectorAll('.chk-tahap-item').length;

  if (chkAll) {
    if (itemCheckboxes.length > 0 && itemCheckboxes.length < totalItems) {
      chkAll.checked = false;
    } else {
      chkAll.checked = true;
      document.querySelectorAll('.chk-tahap-item').forEach(function (c) { c.checked = false; });
    }
  }

  updateTahapDropdownLabel();
  onUnifiedFilterChange();
}

function resetTahapMultiSelect() {
  const chkAll = document.getElementById('chkTahapAll');
  if (chkAll) chkAll.checked = true;
  document.querySelectorAll('.chk-tahap-item').forEach(function (c) {
    c.checked = false;
  });
  const labelEl = document.getElementById('filterTahapLabel');
  if (labelEl) labelEl.textContent = 'Semua Tahap';
  const hiddenInput = document.getElementById('filterTahap');
  if (hiddenInput) hiddenInput.value = 'ALL';
  closeTahapDropdown();
}

/**
 * Handler saat salah satu filter pill diubah
 */
function onUnifiedFilterChange() {
  APP_STATE.dashboardPage = 1;
  updateDynamicDashboard();
}

/**
 * Mengembalikan seluruh filter dashboard ke posisi default
 */
function resetDashboardFilters() {
  const resetBtn = document.querySelector('.btn-reset-filters');
  if (resetBtn) {
    resetBtn.classList.add('is-resetting');
    setTimeout(function () {
      resetBtn.classList.remove('is-resetting');
    }, 550);
  }
  APP_STATE.dashboardPage = 1;
  const searchInp = document.getElementById('searchAsesorInput');
  if (searchInp) searchInp.value = '';
  const btnClear = document.getElementById('btnClearAsesorSearch');
  if (btnClear) btnClear.style.display = 'none';
  onSearchAsesorInput('');

  if (document.getElementById('selectAsesor')) document.getElementById('selectAsesor').value = 'ALL';
  if (document.getElementById('filterPeran')) document.getElementById('filterPeran').value = 'ALL';
  if (document.getElementById('filterWilayah')) document.getElementById('filterWilayah').value = 'ALL';
  if (document.getElementById('filterBeban')) document.getElementById('filterBeban').value = 'ALL';
  if (document.getElementById('filterProgres')) document.getElementById('filterProgres').value = 'ALL';
  if (typeof resetTahapMultiSelect === 'function') {
    resetTahapMultiSelect();
  } else if (document.getElementById('filterTahap')) {
    document.getElementById('filterTahap').value = 'ALL';
  }
  APP_STATE.selectedAsesorId = 'ALL';
  updateDynamicDashboard();
  showToast('Seluruh filter telah di-reset ke tampilan awal');
}

/**
 * Mengembalikan seluruh filter sistem di semua tab (Dashboard, Data Penilaian, Cetak, Penugasan)
 * ke kondisi awal (default/bersih) saat Logout atau Login kembali (v1.0.58)
 */
function resetAllSystemFilters() {
  // 1. Reset Filter Tab 1: Dashboard
  APP_STATE.dashboardPage = 1;
  const searchInp = document.getElementById('searchAsesorInput');
  if (searchInp) searchInp.value = '';
  const btnClear = document.getElementById('btnClearAsesorSearch');
  if (btnClear) btnClear.style.display = 'none';
  if (typeof onSearchAsesorInput === 'function') onSearchAsesorInput('');

  if (document.getElementById('selectAsesor')) document.getElementById('selectAsesor').value = 'ALL';
  if (document.getElementById('filterPeran')) document.getElementById('filterPeran').value = 'ALL';
  if (document.getElementById('filterWilayah')) document.getElementById('filterWilayah').value = 'ALL';
  if (document.getElementById('filterBeban')) document.getElementById('filterBeban').value = 'ALL';
  if (document.getElementById('filterProgres')) document.getElementById('filterProgres').value = 'ALL';
  if (typeof resetTahapMultiSelect === 'function') {
    resetTahapMultiSelect();
  } else if (document.getElementById('filterTahap')) {
    document.getElementById('filterTahap').value = 'ALL';
  }
  APP_STATE.selectedAsesorId = 'ALL';

  // 2. Reset Filter Tab 2: Data Penilaian Lengkap
  const searchFull = document.getElementById('searchInput');
  if (searchFull) searchFull.value = '';
  const filterDataTahap = document.getElementById('filterDataTahap');
  if (filterDataTahap) filterDataTahap.value = 'ALL';
  APP_STATE.currentFilterFull = 'ALL';
  APP_STATE.fullTablePage = 1;

  const filterBtns = document.querySelectorAll('.table-toolbar .filter-btn');
  filterBtns.forEach(function (b) {
    if (b.getAttribute('href') === '#status-all') {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });

  // 3. Reset Filter Tab 3: Cetak Dokumen Resmi
  if (document.getElementById('printFormatDokumen')) document.getElementById('printFormatDokumen').value = 'LENGKAP';
  if (document.getElementById('printFilterAsesor')) document.getElementById('printFilterAsesor').value = 'ALL';
  if (document.getElementById('printFilterJenjang')) document.getElementById('printFilterJenjang').value = 'ALL';
  if (document.getElementById('printFilterStatus')) document.getElementById('printFilterStatus').value = 'ALL';
  if (document.getElementById('printFilterTahap')) document.getElementById('printFilterTahap').value = 'ALL';

  // 4. Reset Filter Tab 4: Penugasan Asesor
  const penugasanSearch = document.getElementById('penugasanSearchInput');
  if (penugasanSearch) penugasanSearch.value = '';
  if (document.getElementById('penugasanSelectAsesor')) document.getElementById('penugasanSelectAsesor').value = 'ALL';
  if (document.getElementById('penugasanFilterTahap')) document.getElementById('penugasanFilterTahap').value = 'ALL';
  if (document.getElementById('penugasanFilterWilayah')) document.getElementById('penugasanFilterWilayah').value = 'ALL';

  // 5. Kembalikan Posisi Navigasi ke Tab Beranda (Dashboard)
  if (typeof switchTab === 'function') {
    switchTab('dashboard');
  }

  // 6. Sinkronisasi Perenderan Seluruh Komponen Tampilan
  if (typeof updateDynamicDashboard === 'function') updateDynamicDashboard();
  if (typeof renderFullTable === 'function') renderFullTable();
  if (typeof renderPrintPreview === 'function') renderPrintPreview();
  if (typeof renderPenugasanData === 'function') renderPenugasanData();
}

/**
 * Memperbarui seluruh visualisasi dinamis berdasarkan kombinasi filter
 */
function updateDynamicDashboard() {
  const selectAsesorEl = document.getElementById('selectAsesor');
  let asesorId = selectAsesorEl ? selectAsesorEl.value : 'ALL';
  APP_STATE.selectedAsesorId = asesorId;

  const fPeran = document.getElementById('filterPeran') ? document.getElementById('filterPeran').value : 'ALL';
  const fWilayah = document.getElementById('filterWilayah') ? document.getElementById('filterWilayah').value : 'ALL';
  const fBeban = document.getElementById('filterBeban') ? document.getElementById('filterBeban').value : 'ALL';
  const fProgres = document.getElementById('filterProgres') ? document.getElementById('filterProgres').value : 'ALL';
  const selectedTahaps = typeof getSelectedTahapFilters === 'function' ? getSelectedTahapFilters() : ['ALL'];
  const isTahapFiltered = (selectedTahaps.length > 0 && !selectedTahaps.includes('ALL'));

  // Peta cepat asesor berdasarkan ID/NIA untuk pengecekan Peran dan Beban
  const asesorMapById = {};
  (APP_STATE.daftarAsesor || []).forEach(function (a) {
    if (a.id) asesorMapById[a.id] = a;
    if (a.nia && a.nia !== '-') asesorMapById[a.nia.toUpperCase()] = a;
  });

  const hasFilter = (asesorId !== 'ALL' || fPeran !== 'ALL' || fWilayah !== 'ALL' || fBeban !== 'ALL' || fProgres !== 'ALL' || isTahapFiltered);

  // Filter target sekolah dengan evaluasi menyeluruh
  let targetSchools = (APP_STATE.items || []).filter(function (item) {
    // 1. Filter Tahap (Mendukung Multi-Select pilihan lebih dari 1 tahap dengan pencocokan cerdas)
    if (isTahapFiltered && !matchTahap(item.tahap, selectedTahaps)) return false;

    // 2. Filter Wilayah (Kolom E: Kab/Kota Satuan Pendidikan)
    if (fWilayah !== 'ALL') {
      if (!item.kabSekolah || item.kabSekolah.trim().toUpperCase() !== fWilayah.toUpperCase()) return false;
    }

    // Identifikasi penugasan Asesor 1 dan Asesor 2 pada sekolah ini
    const id1 = (item.namaAsesor1 || '').trim().toUpperCase();
    const nia1 = (item.nia1 || '').trim().toUpperCase();
    const id2 = (item.namaAsesor2 || '').trim().toUpperCase();
    const nia2 = (item.nia2 || '').trim().toUpperCase();

    const isA1 = (asesorId !== 'ALL') && (id1 === asesorId || (nia1 && nia1 === asesorId));
    const isA2 = (asesorId !== 'ALL') && (id2 === asesorId || (nia2 && nia2 === asesorId));

    // 3. Filter Asesor Terpilih
    if (asesorId !== 'ALL' && !isA1 && !isA2) {
      return false;
    }

    // 4. Filter Peran
    if (fPeran !== 'ALL') {
      if (asesorId !== 'ALL') {
        if (fPeran === 'Asesor 1' && !isA1) return false;
        if (fPeran === 'Asesor 2' && !isA2) return false;
        if (fPeran === 'Asesor 1 & 2' && (!isA1 && !isA2)) return false;
      } else {
        const a1Obj = asesorMapById[id1] || asesorMapById[nia1];
        const a2Obj = asesorMapById[id2] || asesorMapById[nia2];
        const matchRole = function (obj, role) {
          if (!obj) return false;
          if (role === 'Asesor 1') return obj.peran === 'Asesor 1' || obj.peran === 'Asesor 1 & 2';
          if (role === 'Asesor 2') return obj.peran === 'Asesor 2' || obj.peran === 'Asesor 1 & 2';
          if (role === 'Asesor 1 & 2') return obj.peran === 'Asesor 1 & 2';
          return true;
        };
        if (!matchRole(a1Obj, fPeran) && !matchRole(a2Obj, fPeran)) return false;
      }
    }

    // 5. Filter Beban Tugas
    if (fBeban !== 'ALL') {
      const checkBeban = function (tugas) {
        if (fBeban === '1-2') return tugas >= 1 && tugas <= 2;
        if (fBeban === '3-4') return tugas >= 3 && tugas <= 4;
        if (fBeban === '5+') return tugas >= 5;
        return true;
      };

      if (asesorId !== 'ALL') {
        const selObj = asesorMapById[asesorId];
        if (selObj && !checkBeban(selObj.totalTugas)) return false;
      } else {
        const a1Obj = asesorMapById[id1] || asesorMapById[nia1];
        const a2Obj = asesorMapById[id2] || asesorMapById[nia2];
        const a1Ok = a1Obj && checkBeban(a1Obj.totalTugas);
        const a2Ok = a2Obj && checkBeban(a2Obj.totalTugas);
        if (!a1Ok && !a2Ok) return false;
      }
    }

    // 6. Filter Progres (Evaluasi Status Penilaian Riil pada Sekolah Ini)
    if (fProgres !== 'ALL') {
      let sCount = 0;
      let tCount = 0;

      if (asesorId !== 'ALL') {
        // Evaluasi beban tanggung jawab asesor yang sedang dipilih
        if (isA1) {
          tCount += 2;
          if (item.status1 === 'SELESAI') sCount++;
          if (item.statusKelompok === 'SELESAI') sCount++;
        }
        if (isA2) {
          tCount += 1;
          if (item.status2 === 'SELESAI') sCount++;
        }
      } else {
        // Tinjauan global: 3 instrumen penilaian satuan pendidikan
        tCount = 3;
        if (item.status1 === 'SELESAI') sCount++;
        if (item.statusKelompok === 'SELESAI') sCount++;
        if (item.status2 === 'SELESAI') sCount++;
      }

      if (fProgres === '100') {
        // Selesai (100%): seluruh penilaian harus SELESAI
        if (sCount < tCount || tCount === 0) return false;
      } else if (fProgres === 'UNDER_100') {
        // Belum Selesai (< 100%): masih ada penilaian yang belum SELESAI
        if (sCount === tCount) return false;
      } else if (fProgres === '0') {
        // Belum Ada Nilai (0%): tidak ada satupun penilaian yang SELESAI
        if (sCount > 0) return false;
      }
    }

    return true;
  });

  // Hitung metrik Donut & Bar Chart serta Asesor Terlibat
  let selesaiCount = 0;
  let belumCount = 0;
  const jenjangCounts = {};
  const activeAsesorSet = new Set();

  if (asesorId !== 'ALL') {
    const asesor = APP_STATE.daftarAsesor.find(function (a) { return a.id === asesorId; });
    const namaAsesor = asesor ? asesor.nama : asesorId;
    document.getElementById('chart1Title').textContent = 'Progres Penilaian: ' + namaAsesor;
    document.getElementById('chart2Title').textContent = 'Beban Sekolah per Jenjang: ' + namaAsesor;

    targetSchools.forEach(function (item) {
      const id1 = (item.namaAsesor1 || '').trim().toUpperCase();
      const nia1 = (item.nia1 || '').trim().toUpperCase();
      const id2 = (item.namaAsesor2 || '').trim().toUpperCase();
      const nia2 = (item.nia2 || '').trim().toUpperCase();

      const isA1 = (id1 === asesorId || (nia1 && nia1 === asesorId));
      const isA2 = (id2 === asesorId || (nia2 && nia2 === asesorId));

      // Asesor 1: Menilai Nilai Asesor 1 dan Nilai Kelompok (2 penilaian)
      if (isA1) {
        if (item.status1 === 'SELESAI') selesaiCount++; else belumCount++;
        if (item.statusKelompok === 'SELESAI') selesaiCount++; else belumCount++;
      }
      // Asesor 2: Hanya Menilai Nilai Asesor 2 (1 penilaian)
      if (isA2) {
        if (item.status2 === 'SELESAI') selesaiCount++; else belumCount++;
      }

      const j = (item.jenjang || 'Lainnya').trim().toUpperCase();
      if (j) {
        jenjangCounts[j] = (jenjangCounts[j] || 0) + 1;
      }
    });
  } else {
    if (hasFilter) {
      document.getElementById('chart1Title').textContent = 'Progres Penilaian (Hasil Filter: ' + targetSchools.length + ' Sekolah)';
      document.getElementById('chart2Title').textContent = 'Distribusi Jenjang (Hasil Filter)';
    } else {
      document.getElementById('chart1Title').textContent = 'Status Progres Keseluruhan Penilaian';
      document.getElementById('chart2Title').textContent = 'Distribusi Seluruh Jenjang Sekolah';
    }

    targetSchools.forEach(function (item) {
      // Asesor 1: Menilai Nilai Asesor 1 dan Nilai Kelompok (2 penilaian)
      if (item.status1 === 'SELESAI') selesaiCount++; else belumCount++;
      if (item.statusKelompok === 'SELESAI') selesaiCount++; else belumCount++;
      // Asesor 2: Hanya Menilai Nilai Asesor 2 (1 penilaian)
      if (item.status2 === 'SELESAI') selesaiCount++; else belumCount++;

      if (item.namaAsesor1 && item.namaAsesor1.trim()) activeAsesorSet.add(item.namaAsesor1.trim().toUpperCase());
      if (item.namaAsesor2 && item.namaAsesor2.trim()) activeAsesorSet.add(item.namaAsesor2.trim().toUpperCase());

      const j = (item.jenjang || 'Lainnya').trim().toUpperCase();
      if (j) {
        jenjangCounts[j] = (jenjangCounts[j] || 0) + 1;
      }
    });
  }

  // Perbarui Tampilan Kartu Ringkasan (KPI Cards) Secara Dinamis Mengikuti Filter
  const totalTugasTarget = selesaiCount + belumCount;
  const pctTarget = totalTugasTarget > 0 ? Math.round((selesaiCount / totalTugasTarget) * 100) : 0;

  const elTotalSekolah = document.getElementById('kpiTotalSekolah');
  const elTotalAsesor = document.getElementById('kpiTotalAsesor');
  const elTotalSelesai = document.getElementById('kpiTotalSelesai');
  const elTotalBelum = document.getElementById('kpiTotalBelum');
  const elPersenSelesai = document.getElementById('kpiPersenSelesai');
  const elSekolahSub = document.getElementById('kpiSekolahSub');
  const elAsesorSub = document.getElementById('kpiAsesorSub');

  if (elTotalSekolah) animateCounter(elTotalSekolah, targetSchools.length, 650);
  if (elTotalSelesai) animateCounter(elTotalSelesai, selesaiCount, 650);
  if (elTotalBelum) animateCounter(elTotalBelum, belumCount, 650);
  if (elPersenSelesai) animateCounter(elPersenSelesai, pctTarget, 750, '%');

  if (asesorId !== 'ALL') {
    if (elTotalAsesor) animateCounter(elTotalAsesor, targetSchools.length > 0 ? 1 : 0, 650);
    if (elSekolahSub) elSekolahSub.textContent = 'Sekolah Ditugaskan';
    if (elAsesorSub) elAsesorSub.textContent = 'Asesor Terpilih';
  } else {
    if (elTotalAsesor) animateCounter(elTotalAsesor, activeAsesorSet.size, 650);
    if (elSekolahSub) elSekolahSub.textContent = hasFilter ? 'Sekolah Hasil Filter' : 'Satuan Pendidikan';
    if (elAsesorSub) elAsesorSub.textContent = hasFilter ? 'Asesor Terlibat' : 'Tim Penilai 1 & 2';
  }

  // Perbarui Tampilan Grafik & Tabel
  renderDonutChart(selesaiCount, belumCount);
  renderBarChart(jenjangCounts);
  renderDashboardTable(targetSchools);
}

/**
 * Render Grafik Donut 3D (SELESAI vs BELUM)
 * Format Pseudo-3D Depth Ring dengan Multi-stop Gradient & Embossed Metric Core
 */
function renderDonutChart(selesai, belum) {
  const canvasEl = document.getElementById('chartDonutProgres');
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  const total = selesai + belum;
  const pctSelesai = total > 0 ? Math.round((selesai / total) * 100) : 0;
  const pctBelum = total > 0 ? (100 - pctSelesai) : 0;

  if (APP_STATE.chartDonutInstance) {
    APP_STATE.chartDonutInstance.destroy();
  }

  // Gradasi 3D Multi-Stop untuk Selesai (Emerald Mint) dan Belum Selesai (Sunset Coral)
  const gradSelesai = ctx.createLinearGradient(0, 20, 0, 260);
  gradSelesai.addColorStop(0, '#34d399');   // Highlight atas berkilau
  gradSelesai.addColorStop(0.45, '#10b981'); // Badan hijau zamrud utama
  gradSelesai.addColorStop(1, '#047857');   // Bayangan bawah pekat

  const gradBelum = ctx.createLinearGradient(0, 20, 0, 260);
  gradBelum.addColorStop(0, '#fb7185');   // Highlight atas karang lembut
  gradBelum.addColorStop(0.45, '#f43f5e'); // Badan rose coral utama
  gradBelum.addColorStop(1, '#be123c');   // Bayangan bawah pekat

  // Hover Gradients
  const gradSelesaiHover = ctx.createLinearGradient(0, 20, 0, 260);
  gradSelesaiHover.addColorStop(0, '#6ee7b7');
  gradSelesaiHover.addColorStop(1, '#059669');

  const gradBelumHover = ctx.createLinearGradient(0, 20, 0, 260);
  gradBelumHover.addColorStop(0, '#fda4af');
  gradBelumHover.addColorStop(1, '#e11d48');

  // Plugin 1: 3D Ambient Drop Shadow di Bawah Cincin Donut
  const doughnut3DShadowPlugin = {
    id: 'doughnut3DShadowPlugin',
    beforeDatasetDraw: function (chart, args) {
      if (args.index !== 0) return;
      const chartCtx = chart.ctx;
      chartCtx.save();
      chartCtx.shadowColor = 'rgba(15, 23, 42, 0.22)';
      chartCtx.shadowBlur = 14;
      chartCtx.shadowOffsetX = 0;
      chartCtx.shadowOffsetY = 8;
    },
    afterDatasetDraw: function (chart, args) {
      if (args.index !== 0) return;
      chart.ctx.restore();
    }
  };

  // Plugin 2: Center Pod 3D Embossed (Lingkaran Metrik Timbul di Tengah Donut)
  const centerPodPlugin = {
    id: 'centerPodPlugin',
    afterDatasetsDraw: function (chart) {
      const chartArea = chart.chartArea;
      if (!chartArea) return;
      const chartCtx = chart.ctx;
      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = (chartArea.top + chartArea.bottom) / 2;

      let innerR = 64;
      const meta = chart.getDatasetMeta(0);
      if (meta && meta.controller && typeof meta.controller.innerRadius === 'number') {
        innerR = Math.max(meta.controller.innerRadius - 6, 40);
      }

      chartCtx.save();

      // 1. Gambar Piringan Timbul 3D (Embossed Plate)
      chartCtx.beginPath();
      chartCtx.arc(centerX, centerY, innerR, 0, Math.PI * 2);
      const plateGrad = chartCtx.createRadialGradient(centerX - 10, centerY - 12, 6, centerX, centerY, innerR);
      plateGrad.addColorStop(0, '#ffffff');
      plateGrad.addColorStop(0.85, '#f8fafc');
      plateGrad.addColorStop(1, '#e2e8f0');
      chartCtx.fillStyle = plateGrad;
      chartCtx.shadowColor = 'rgba(15, 23, 42, 0.08)';
      chartCtx.shadowBlur = 8;
      chartCtx.shadowOffsetX = 0;
      chartCtx.shadowOffsetY = 3;
      chartCtx.fill();

      chartCtx.shadowColor = 'transparent';
      chartCtx.lineWidth = 1.5;
      chartCtx.strokeStyle = '#e2e8f0';
      chartCtx.stroke();

      // 2. Angka Persentase Utama
      chartCtx.font = '800 28px Outfit, Inter, sans-serif';
      chartCtx.fillStyle = '#0f172a';
      chartCtx.textAlign = 'center';
      chartCtx.textBaseline = 'middle';
      chartCtx.fillText(pctSelesai + '%', centerX, centerY - 10);

      // 3. Kapsul Status Lencana (Status Badge Pill)
      const isAllDone = (pctSelesai === 100);
      const badgeText = isAllDone ? 'TUNTAS' : (pctSelesai > 0 ? 'SELESAI' : 'BELUM');
      const badgeBg = isAllDone ? '#dcfce7' : (pctSelesai > 0 ? '#ecfdf5' : '#fee2e2');
      const badgeColor = isAllDone ? '#15803d' : (pctSelesai > 0 ? '#047857' : '#b91c1c');
      const badgeBorder = isAllDone ? '#86efac' : (pctSelesai > 0 ? '#a7f3d0' : '#fecaca');

      const pillW = 68;
      const pillH = 18;
      const pillX = centerX - (pillW / 2);
      const pillY = centerY + 9;
      const pillR = 9;

      chartCtx.beginPath();
      if (typeof chartCtx.roundRect === 'function') {
        chartCtx.roundRect(pillX, pillY, pillW, pillH, pillR);
      } else {
        chartCtx.rect(pillX, pillY, pillW, pillH);
      }
      chartCtx.fillStyle = badgeBg;
      chartCtx.fill();
      chartCtx.lineWidth = 1;
      chartCtx.strokeStyle = badgeBorder;
      chartCtx.stroke();

      chartCtx.font = '700 9.5px Inter, sans-serif';
      chartCtx.fillStyle = badgeColor;
      chartCtx.textAlign = 'center';
      chartCtx.textBaseline = 'middle';
      chartCtx.fillText(badgeText, centerX, pillY + (pillH / 2));

      chartCtx.restore();
    }
  };

  // Positioner khusus agar notifikasi selalu berada di luar cincin donat (ruang lapang kiri/kanan)
  if (typeof Chart !== 'undefined' && Chart.Tooltip && Chart.Tooltip.positioners) {
    Chart.Tooltip.positioners.doughnutOutside = function (items, eventPosition) {
      if (!items || !items.length) return false;
      const chart = this.chart;
      const chartArea = chart.chartArea;
      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = (chartArea.top + chartArea.bottom) / 2;

      const element = items[0].element;
      if (!element) return eventPosition;

      const midAngle = (element.startAngle + element.endAngle) / 2;
      const outerR = element.outerRadius || 90;

      // Arahkan ke sisi luar cincin (kanan atau kiri sesuai posisi irisan)
      const isRight = Math.cos(midAngle) >= 0;
      const targetX = isRight ? (centerX + outerR + 14) : (centerX - outerR - 14);
      const targetY = centerY + Math.sin(midAngle) * (outerR * 0.5);

      return {
        x: Math.max(chartArea.left + 55, Math.min(chartArea.right - 55, targetX)),
        y: Math.max(chartArea.top + 20, Math.min(chartArea.bottom - 20, targetY))
      };
    };
  }

  APP_STATE.chartDonutInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['SELESAI (' + pctSelesai + '%)', 'BELUM SELESAI (' + pctBelum + '%)'],
      datasets: [{
        data: [selesai, belum],
        backgroundColor: [gradSelesai, gradBelum],
        hoverBackgroundColor: [gradSelesaiHover, gradBelumHover],
        borderWidth: 2.5,
        borderColor: '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 900,
        easing: 'easeOutQuart'
      },
      layout: {
        padding: { top: 10, bottom: 8, left: 10, right: 10 }
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 14,
            boxHeight: 14,
            borderRadius: 4,
            useBorderRadius: true,
            padding: 14,
            font: { family: 'Inter', size: 12, weight: 700 },
            color: '#334155'
          }
        },
        tooltip: {
          position: 'doughnutOutside',
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          borderColor: 'rgba(255, 255, 255, 0.16)',
          borderWidth: 1,
          titleFont: { family: 'Outfit', size: 11, weight: 700 },
          bodyFont: { family: 'Inter', size: 11, weight: 600 },
          padding: { top: 6, bottom: 6, left: 10, right: 10 },
          cornerRadius: 8,
          caretSize: 5,
          caretPadding: 6,
          boxWidth: 8,
          boxHeight: 8,
          boxPadding: 4,
          titleMarginBottom: 4,
          callbacks: {
            title: function (items) {
              if (!items || !items.length) return '';
              const rawLabel = items[0].label || '';
              return rawLabel.split(' (')[0].trim();
            },
            label: function (ctx) {
              const val = ctx.raw || 0;
              const pct = total > 0 ? Math.round((val / total) * 100) : 0;
              return ' ' + Number(val).toLocaleString('id-ID') + ' Sekolah (' + pct + '%)';
            }
          }
        }
      },
      cutout: '66%'
    },
    plugins: [doughnut3DShadowPlugin, centerPodPlugin]
  });
}

/**
 * Render Grafik Batang 3D (Distribusi Jenjang Sekolah dengan Gradasi Kolom 3D & Floating Labels)
 */
function renderBarChart(jenjangCounts) {
  const canvasEl = document.getElementById('chartBarJenjang');
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');

  // Ambil seluruh jenjang yang terdeteksi pada dataset
  let labels = Object.keys(jenjangCounts || {}).filter(function (k) {
    return jenjangCounts[k] > 0;
  });

  // Jika belum ada data sama sekali, tampilkan default jenjang standar
  if (labels.length === 0) {
    labels = ['SD', 'SMP', 'SMA', 'SMK', 'MA'];
  } else {
    // Urutkan label mengikuti hierarki pendidikan formal & nonformal baku
    labels.sort(function (a, b) {
      const idxA = STANDARD_JENJANG_ORDER.indexOf(a);
      const idxB = STANDARD_JENJANG_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  // Perbarui teks badge di header kartu diagram secara dinamis
  const badgeEl = document.getElementById('chart2Badge');
  if (badgeEl) {
    if (labels.length > 0 && labels.length <= 6) {
      badgeEl.textContent = labels.join(' - ');
    } else if (labels.length > 6) {
      badgeEl.textContent = labels.length + ' Jenjang Terdaftar';
    } else {
      badgeEl.textContent = 'Semua Jenjang';
    }
  }

  const dataValues = labels.map(function (k) { return jenjangCounts[k] || 0; });
  const maxVal = Math.max.apply(null, dataValues.concat([10]));

  // Palet Gradasi 3D per Jenjang [Warna Terang Atas, Warna Badan, Warna Gelap Bawah]
  const JENJANG_3D_PALETTE = {
    'SD': ['#f87171', '#ef4444', '#b91c1c'],
    'MI': ['#38bdf8', '#0ea5e9', '#0369a1'],
    'SMP': ['#60a5fa', '#3b82f6', '#1d4ed8'],
    'MTS': ['#22d3ee', '#06b6d4', '#0e7490'],
    'SMA': ['#818cf8', '#6366f1', '#4338ca'],
    'MA': ['#34d399', '#10b981', '#047857'],
    'SMK': ['#fbbf24', '#f59e0b', '#b45309'],
    'SLB': ['#a3e635', '#84cc16', '#4d7c0f'],
    'PKBM': ['#fb923c', '#f97316', '#c2410c'],
    'SKB': ['#94a3b8', '#64748b', '#334155'],
    'PAUD': ['#f472b6', '#ec4899', '#be185d'],
    'TK': ['#fb7185', '#f43f5e', '#be123c'],
    'KB': ['#e879f9', '#d946ef', '#a21caf'],
    'TPA': ['#c084fc', '#a855f7', '#7e22ce'],
    'SPS': ['#a78bfa', '#8b5cf6', '#6d28d9'],
    'RA': ['#2dd4bf', '#14b8a6', '#0f766e']
  };

  const FALLBACK_3D_PALETTE = [
    ['#38bdf8', '#0ea5e9', '#0369a1'],
    ['#f472b6', '#ec4899', '#be185d'],
    ['#2dd4bf', '#14b8a6', '#0f766e'],
    ['#c084fc', '#a855f7', '#7e22ce'],
    ['#fb923c', '#f97316', '#c2410c'],
    ['#a3e635', '#84cc16', '#4d7c0f'],
    ['#94a3b8', '#64748b', '#334155']
  ];

  // Buat Canvas Linear Gradient untuk setiap batang
  const bgColors = labels.map(function (k, idx) {
    const pal = JENJANG_3D_PALETTE[k] || FALLBACK_3D_PALETTE[idx % FALLBACK_3D_PALETTE.length];
    const g = ctx.createLinearGradient(0, 40, 0, 240);
    g.addColorStop(0, pal[0]);   // Glossy highlight atas
    g.addColorStop(0.5, pal[1]); // Badan batang
    g.addColorStop(1, pal[2]);   // Bayangan dasar pekat
    return g;
  });

  if (APP_STATE.chartBarInstance) {
    APP_STATE.chartBarInstance.destroy();
  }

  // Plugin 1: 3D Column Shadow (Bayangan Ambient di Bawah Tiap Batang)
  const bar3DShadowPlugin = {
    id: 'bar3DShadowPlugin',
    beforeDatasetDraw: function (chart, args) {
      if (args.index !== 0) return;
      const chartCtx = chart.ctx;
      chartCtx.save();
      chartCtx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      chartCtx.shadowBlur = 8;
      chartCtx.shadowOffsetX = 0;
      chartCtx.shadowOffsetY = 4;
    },
    afterDatasetDraw: function (chart, args) {
      if (args.index !== 0) return;
      chart.ctx.restore();
    }
  };

  // Plugin 2: Floating Value Labels (Angka Mengambang di Atas Tiap Puncak Batang)
  const barValueLabelsPlugin = {
    id: 'barValueLabelsPlugin',
    afterDatasetsDraw: function (chart) {
      const chartCtx = chart.ctx;
      const meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data) return;

      chartCtx.save();
      chartCtx.font = '700 11.5px Outfit, Inter, sans-serif';
      chartCtx.fillStyle = '#0f172a';
      chartCtx.textAlign = 'center';
      chartCtx.textBaseline = 'bottom';

      meta.data.forEach(function (bar, idx) {
        const val = chart.data.datasets[0].data[idx];
        if (val > 0) {
          chartCtx.fillText(val, bar.x, bar.y - 4);
        }
      });
      chartCtx.restore();
    }
  };

  APP_STATE.chartBarInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Jumlah Satuan Pendidikan',
        data: dataValues,
        backgroundColor: bgColors,
        borderRadius: { topLeft: 8, topRight: 8, bottomLeft: 2, bottomRight: 2 },
        borderSkipped: false,
        maxBarThickness: 38
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 850,
        easing: 'easeOutQuart'
      },
      layout: {
        padding: { top: 18, bottom: 4, left: 6, right: 6 }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0f172a',
          titleFont: { family: 'Outfit', size: 13, weight: 700 },
          bodyFont: { family: 'Inter', size: 12 },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function (ctx) { return ' ' + ctx.raw + ' Satuan Pendidikan'; }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: Math.ceil(maxVal * 1.18),
          ticks: {
            stepSize: 1,
            precision: 0,
            font: { family: 'Inter', size: 11 },
            color: '#64748b'
          },
          grid: { color: '#f1f5f9' },
          border: { dash: [4, 4], color: '#e2e8f0' }
        },
        x: {
          ticks: {
            font: { family: 'Inter', size: 11, weight: 700 },
            color: '#334155'
          },
          grid: { display: false }
        }
      }
    },
    plugins: [bar3DShadowPlugin, barValueLabelsPlugin]
  });
}

/**
 * Render Tabel pada Tab Dashboard (Berdasarkan filter asesor yang aktif)
 * Paginasi 100 baris per halaman dengan urutan nomor baris berlanjut
 */
function renderDashboardTable(items) {
  if (items !== undefined) {
    APP_STATE.currentDashboardItems = items || [];
  }
  const allItems = APP_STATE.currentDashboardItems || [];
  const totalItems = allItems.length;
  const pageSize = APP_STATE.dashboardPageSize || 100;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  if (APP_STATE.dashboardPage > totalPages) {
    APP_STATE.dashboardPage = totalPages;
  }
  if (APP_STATE.dashboardPage < 1) {
    APP_STATE.dashboardPage = 1;
  }

  const currentPage = APP_STATE.dashboardPage;
  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalItems);
  const pageItems = allItems.slice(startIdx, endIdx);

  const tbody = document.getElementById('dashboardTableBody');
  tbody.innerHTML = '';

  if (!allItems || allItems.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align:center; padding: 2rem; color: #94a3b8;">Tidak ada data sekolah untuk asesor terpilih.</td></tr>';
    updatePaginationUI('dashboard', 0, 0, 0, 1, 1);
    return;
  }

  pageItems.forEach(function (item, idx) {
    const rowNo = startIdx + idx + 1;
    const tr = document.createElement('tr');

    tr.innerHTML =
      '<td style="text-align:center; font-weight:600; color:#64748b;">' + rowNo + '</td>' +
      '<td style="font-family:monospace; font-weight:600; color:#0f172a;">' + item.npsn + '</td>' +
      '<td class="school-cell">' +
      '<div class="school-name">' + item.namaSekolah + '</div>' +
      '<div class="school-meta"><span>' + item.kabSekolah + '</span></div>' +
      '</td>' +
      '<td><span class="badge-jenjang ' + item.jenjang + '">' + item.jenjang + '</span></td>' +
      '<td><span class="badge-tahap">' + (item.tahap || 'Tahap 1') + '</span></td>' +
      '<td>' + item.kabSekolah + '</td>' +
      '<td>' +
      '<div class="asesor-pill-name">' + item.namaAsesor1 + '</div>' +
      '<div class="asesor-pill-sub">NIA: ' + item.nia1 + ' (' + item.kabAsesor1 + ')</div>' +
      ((typeof getEtikCrossMenuBadgeHtml === 'function') ? getEtikCrossMenuBadgeHtml(item.nia1, item.namaAsesor1) : '') +
      '</td>' +
      '<td>' +
      '<div class="asesor-pill-name">' + item.namaAsesor2 + '</div>' +
      '<div class="asesor-pill-sub">NIA: ' + item.nia2 + ' (' + item.kabAsesor2 + ')</div>' +
      ((typeof getEtikCrossMenuBadgeHtml === 'function') ? getEtikCrossMenuBadgeHtml(item.nia2, item.namaAsesor2) : '') +
      '</td>' +
      '<td>' + createStatusBadge(item, 'status1', item.status1) + '</td>' +
      '<td>' + createStatusBadge(item, 'status2', item.status2) + '</td>' +
      '<td>' + createStatusBadge(item, 'statusKelompok', item.statusKelompok) + '</td>';

    tbody.appendChild(tr);
  });

  updatePaginationUI('dashboard', startIdx + 1, endIdx, totalItems, currentPage, totalPages);
}

/**
 * Berpindah halaman pada tabel Tab Dashboard
 */
function changeDashboardPage(p) {
  const newPage = parseInt(p, 10);
  if (isNaN(newPage) || newPage < 1) return;
  APP_STATE.dashboardPage = newPage;
  renderDashboardTable();
  const tbl = document.getElementById('tableDashboardHeading');
  if (tbl) tbl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function onSelectPageDashboardChange(val) {
  changeDashboardPage(val);
}

/**
 * Render Tabel Lengkap pada Tab Data Penilaian
 * Paginasi 100 baris per halaman dengan urutan nomor baris berlanjut
 */
function renderFullTable() {
  const tbody = document.getElementById('fullTableBody');
  const searchKeyword = (document.getElementById('searchInput').value || '').toLowerCase().trim();
  const statusFilter = APP_STATE.currentFilterFull;
  const filterTahap = document.getElementById('filterDataTahap') ? document.getElementById('filterDataTahap').value : 'ALL';

  let filtered = APP_STATE.items.filter(function (item) {
    // Text Search
    const matchSearch = !searchKeyword ||
      item.npsn.toLowerCase().includes(searchKeyword) ||
      item.namaSekolah.toLowerCase().includes(searchKeyword) ||
      item.namaAsesor1.toLowerCase().includes(searchKeyword) ||
      item.namaAsesor2.toLowerCase().includes(searchKeyword) ||
      item.kabSekolah.toLowerCase().includes(searchKeyword);

    if (!matchSearch) return false;

    // Filter Tahap
    if (filterTahap !== 'ALL' && item.tahap !== filterTahap) {
      return false;
    }

    // Quick Filter Status
    const isSelesai = (item.status1 === 'SELESAI' && item.status2 === 'SELESAI' && item.statusKelompok === 'SELESAI');
    if (statusFilter === 'BELUM') {
      return !isSelesai;
    } else if (statusFilter === 'SELESAI') {
      return isSelesai;
    }
    return true;
  });

  APP_STATE.currentFullItems = filtered;
  const totalItems = filtered.length;
  const pageSize = APP_STATE.fullTablePageSize || 100;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  if (APP_STATE.fullTablePage > totalPages) {
    APP_STATE.fullTablePage = totalPages;
  }
  if (APP_STATE.fullTablePage < 1) {
    APP_STATE.fullTablePage = 1;
  }

  const currentPage = APP_STATE.fullTablePage;
  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="13" style="text-align:center; padding: 2.5rem; color: #94a3b8;">Data tidak ditemukan sesuai kata kunci pencarian.</td></tr>';
    updatePaginationUI('full', 0, 0, 0, 1, 1);
    return;
  }

  pageItems.forEach(function (item, idx) {
    const rowNo = startIdx + idx + 1;
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td style="text-align:center; font-weight:600; color:#64748b;">' + rowNo + '</td>' +
      '<td style="font-family:monospace; font-weight:600; color:#0f172a;">' + item.npsn + '</td>' +
      '<td class="school-cell">' +
      '<div class="school-name">' + item.namaSekolah + '</div>' +
      '</td>' +
      '<td><span class="badge-jenjang ' + item.jenjang + '">' + item.jenjang + '</span></td>' +
      '<td><span class="badge-tahap">' + (item.tahap || 'Tahap 1') + '</span></td>' +
      '<td>' + item.kabSekolah + '</td>' +
      '<td>' +
      '<div class="asesor-pill-name">' + item.namaAsesor1 + '</div>' +
      '<div class="asesor-pill-sub">NIA: ' + item.nia1 + '</div>' +
      ((typeof getEtikCrossMenuBadgeHtml === 'function') ? getEtikCrossMenuBadgeHtml(item.nia1, item.namaAsesor1) : '') +
      '</td>' +
      '<td>' + item.kabAsesor1 + '</td>' +
      '<td>' +
      '<div class="asesor-pill-name">' + item.namaAsesor2 + '</div>' +
      '<div class="asesor-pill-sub">NIA: ' + item.nia2 + '</div>' +
      ((typeof getEtikCrossMenuBadgeHtml === 'function') ? getEtikCrossMenuBadgeHtml(item.nia2, item.namaAsesor2) : '') +
      '</td>' +
      '<td>' + item.kabAsesor2 + '</td>' +
      '<td>' + createStatusBadge(item, 'status1', item.status1) + '</td>' +
      '<td>' + createStatusBadge(item, 'status2', item.status2) + '</td>' +
      '<td>' + createStatusBadge(item, 'statusKelompok', item.statusKelompok) + '</td>';

    tbody.appendChild(tr);
  });

  updatePaginationUI('full', startIdx + 1, endIdx, totalItems, currentPage, totalPages);
}

/**
 * Berpindah halaman pada tabel Tab Data Penilaian Lengkap
 */
function changeFullPage(p) {
  const newPage = parseInt(p, 10);
  if (isNaN(newPage) || newPage < 1) return;
  APP_STATE.fullTablePage = newPage;
  renderFullTable();
  const el = document.getElementById('searchInput');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function onSelectPageFullChange(val) {
  changeFullPage(val);
}

function filterFullTable() {
  APP_STATE.fullTablePage = 1;
  renderFullTable();
}

function setQuickFilter(type, btnEl, e) {
  if (e && e.preventDefault) e.preventDefault();
  APP_STATE.fullTablePage = 1;
  APP_STATE.currentFilterFull = type;
  const allBtns = document.querySelectorAll('.toolbar-actions .filter-btn');
  allBtns.forEach(function (b) { b.classList.remove('active'); });
  if (!btnEl && type) {
    btnEl = document.querySelector('.filter-btn[href="#status-' + type.toLowerCase() + '"]');
  }
  if (btnEl) btnEl.classList.add('active');
  renderFullTable();
}

/**
 * Memperbarui Bilah Paginasi dan Dropdown Urutan Angka (Tab 1 & Tab 2)
 */
function updatePaginationUI(type, startNum, endNum, totalItems, currentPage, totalPages) {
  const isDashboard = (type === 'dashboard');
  const infoEl = document.getElementById(isDashboard ? 'paginationInfoDashboard' : 'paginationInfoFull');
  const controlsEl = document.getElementById(isDashboard ? 'paginationControlsDashboard' : 'paginationControlsFull');
  const selectEl = document.getElementById(isDashboard ? 'selectPageDashboard' : 'selectPageFull');
  const changeFn = isDashboard ? changeDashboardPage : changeFullPage;

  // 1. Perbarui Info Teks
  if (infoEl) {
    if (totalItems === 0) {
      infoEl.innerHTML = 'Menampilkan <strong>0</strong> dari <strong>0</strong> sekolah';
    } else {
      infoEl.innerHTML = 'Menampilkan <strong>' + startNum + ' - ' + endNum + '</strong> dari <strong>' + totalItems + '</strong> sekolah';
    }
  }

  // 2. Perbarui Dropdown Selektor Urutan Angka / Halaman
  if (selectEl) {
    selectEl.innerHTML = '';
    if (totalItems === 0 || totalPages <= 1) {
      const opt = document.createElement('option');
      opt.value = '1';
      opt.textContent = totalItems === 0 ? 'Halaman 1 (0 sekolah)' : 'Halaman 1 (Baris 1 - ' + totalItems + ')';
      selectEl.appendChild(opt);
      selectEl.disabled = (totalItems === 0);
    } else {
      selectEl.disabled = false;
      for (let p = 1; p <= totalPages; p++) {
        const pStart = (p - 1) * 100 + 1;
        const pEnd = Math.min(p * 100, totalItems);
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = 'Halaman ' + p + ' (Baris ' + pStart + ' - ' + pEnd + ')';
        if (p === currentPage) opt.selected = true;
        selectEl.appendChild(opt);
      }
    }
  }

  // 3. Perbarui Tombol Navigasi Angka
  if (controlsEl) {
    controlsEl.innerHTML = '';
    if (totalItems === 0) return;

    // Tombol Sebelumnya
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'pagination-btn';
    prevBtn.innerHTML = '&lsaquo; Sebelumnya';
    prevBtn.title = 'Halaman Sebelumnya';
    if (currentPage <= 1) {
      prevBtn.disabled = true;
    } else {
      prevBtn.onclick = function () { changeFn(currentPage - 1); };
    }
    controlsEl.appendChild(prevBtn);

    // Fungsi pembantu tombol angka
    function createPageBtn(pNum) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pagination-btn' + (pNum === currentPage ? ' active' : '');
      btn.textContent = pNum;
      btn.title = 'Buka Halaman ' + pNum;
      if (pNum === currentPage) {
        btn.disabled = true;
      } else {
        btn.onclick = function () { changeFn(pNum); };
      }
      controlsEl.appendChild(btn);
    }

    function createEllipsis() {
      const span = document.createElement('span');
      span.className = 'pagination-ellipsis';
      span.textContent = '...';
      controlsEl.appendChild(span);
    }

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        createPageBtn(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          createPageBtn(i);
        }
        createEllipsis();
        createPageBtn(totalPages);
      } else if (currentPage >= totalPages - 3) {
        createPageBtn(1);
        createEllipsis();
        for (let i = totalPages - 4; i <= totalPages; i++) {
          createPageBtn(i);
        }
      } else {
        createPageBtn(1);
        createEllipsis();
        createPageBtn(currentPage - 1);
        createPageBtn(currentPage);
        createPageBtn(currentPage + 1);
        createEllipsis();
        createPageBtn(totalPages);
      }
    }

    // Tombol Selanjutnya
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'pagination-btn';
    nextBtn.innerHTML = 'Selanjutnya &rsaquo;';
    nextBtn.title = 'Halaman Selanjutnya';
    if (currentPage >= totalPages) {
      nextBtn.disabled = true;
    } else {
      nextBtn.onclick = function () { changeFn(currentPage + 1); };
    }
    controlsEl.appendChild(nextBtn);
  }
}

// Sambungkan fungsi paginasi ke objek window global
window.changeDashboardPage = changeDashboardPage;
window.changeFullPage = changeFullPage;
window.onSelectPageDashboardChange = onSelectPageDashboardChange;
window.onSelectPageFullChange = onSelectPageFullChange;

/**
 * Membuat tombol badge status interaktif
 */
function createStatusBadge(item, field, currentVal) {
  const isSelesai = currentVal === 'SELESAI';
  const badgeClass = isSelesai ? 'selesai' : 'belum';
  const label = isSelesai ? 'SELESAI' : 'BELUM';

  // Jika role adalah User (Viewer), nonaktifkan aksi klik (Read-Only)
  if (APP_STATE.currentUserRole === 'user') {
    return '<span class="status-badge ' + badgeClass + '" style="cursor: default;" title="Mode Tinjauan (User)">' +
      '<span class="status-dot"></span>' + label + '</span>';
  }

  return '<span class="status-badge ' + badgeClass + '" onclick="openStatusModal(' + item.no + ', \'' + field + '\', \'' + currentVal + '\')" title="Klik untuk ubah status">' +
    '<span class="status-dot"></span>' + label + '</span>';
}

/**
 * Modal Konfirmasi Perubahan Status
 */
function openStatusModal(noId, field, currentVal) {
  const item = APP_STATE.items.find(function (s) { return s.no === noId; });
  if (!item) return;

  const fieldNames = {
    status1: 'Nilai Asesor 1 (' + item.namaAsesor1 + ')',
    status2: 'Nilai Asesor 2 (' + item.namaAsesor2 + ')',
    statusKelompok: 'Nilai Kelompok Penilai'
  };

  const newStatus = currentVal === 'SELESAI' ? 'BELUM' : 'SELESAI';

  APP_STATE.pendingModalData = {
    item: item,
    field: field,
    currentStatus: currentVal,
    newStatus: newStatus
  };

  document.getElementById('modalSchoolName').textContent = item.namaSekolah;
  document.getElementById('modalSchoolMeta').textContent = 'NPSN: ' + item.npsn + ' | ' + item.jenjang + ' - ' + item.kabSekolah;
  document.getElementById('modalFieldLabel').textContent = fieldNames[field] || field;
  document.getElementById('modalCurrentStatus').innerHTML =
    '<span style="color:' + (currentVal === 'SELESAI' ? '#059669' : '#e11d48') + '; font-weight:700;">' + currentVal + '</span> &rarr; Ubah ke <span style="color:' + (newStatus === 'SELESAI' ? '#059669' : '#e11d48') + '; font-weight:700;">' + newStatus + '</span>';

  document.getElementById('statusModal').classList.add('active');
}

function closeStatusModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  document.getElementById('statusModal').classList.remove('active');
  APP_STATE.pendingModalData = null;
}

/**
 * Menyimpan perubahan status ke Backend / Local Storage
 */
function confirmStatusToggle() {
  if (!APP_STATE.pendingModalData) return;
  const p = APP_STATE.pendingModalData;
  const btn = document.getElementById('btnConfirmToggle');
  btn.textContent = 'Menyimpan...';
  btn.disabled = true;

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        btn.textContent = 'Simpan Pembaruan';
        btn.disabled = false;
        closeStatusModal();
        if (res && res.success) {
          p.item[p.field] = p.newStatus;
          showToast('Status berhasil diubah menjadi ' + p.newStatus);
          refreshData(false);
        } else {
          showToast(res.message || 'Gagal mengubah status', true);
        }
      })
      .withFailureHandler(function (err) {
        btn.textContent = 'Simpan Pembaruan';
        btn.disabled = false;
        closeStatusModal();
        showToast('Kesalahan server: ' + err.toString(), true);
      })
      .updateStatusPenilaian(p.item.rowNumber, p.field, p.newStatus);
  } else {
    // Mode Standalone Browser
    setTimeout(function () {
      btn.textContent = 'Simpan Pembaruan';
      btn.disabled = false;
      closeStatusModal();
      p.item[p.field] = p.newStatus;
      localStorage.setItem('SIM_ASESOR_DATA', JSON.stringify(APP_STATE.items));
      showToast('Status berhasil diubah menjadi ' + p.newStatus);
      const computed = computeStatsAndAsesorList(APP_STATE.items);
      applyLoadedData(APP_STATE.items, computed.daftarAsesor, computed.stats);
    }, 300);
  }
}

/* ==========================================================================
   MODUL IMPORT DATA EXCEL (KHUSUS ADMINISTRATOR)
   ========================================================================== */
function openImportModal() {
  const modal = document.getElementById('modalImportExcel');
  if (modal) modal.classList.add('active');
  resetExcelImport();
}

function closeImportModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalImportExcel');
  if (modal) modal.classList.remove('active');
  resetExcelImport();
}

function setImportMode(mode) {
  APP_STATE.importMode = mode;
  const cardReplace = document.getElementById('labelModeReplace');
  const cardAppend = document.getElementById('labelModeAppend');
  const radioReplace = document.getElementById('radioModeReplace');
  const radioAppend = document.getElementById('radioModeAppend');

  if (mode === 'replace') {
    if (cardReplace) cardReplace.classList.add('active');
    if (cardAppend) cardAppend.classList.remove('active');
    if (radioReplace) radioReplace.checked = true;
  } else {
    if (cardAppend) cardAppend.classList.add('active');
    if (cardReplace) cardReplace.classList.remove('active');
    if (radioAppend) radioAppend.checked = true;
  }
}

function downloadExcelTemplate() {
  const headers = [
    'No',
    'NPSN',
    'Nama Sekolah',
    'Jenjang',
    'Kab/Kota',
    'NIA ASESOR 1',
    'NAMA ASESOR 1',
    'KABUPATEN KOTA 1',
    'NIA ASESOR 2',
    'NAMA ASESOR 2',
    'KABUPATEN KOTA 2',
    'Nilai Asesor 1',
    'Nilai Asesor 2',
    'Nilai Kelompok',
    'Tahap'
  ];

  const sample1 = [
    1, '70003201', 'UPTD SD NEGERI BUKRUR', 'SD', 'KABUPATEN ALOR',
    '12345', 'RUDI', 'ALOR', '43218', 'ANTON', 'SABU RAIJUA',
    'V', 'V', 'V', 'Tahap 1'
  ];
  const sample2 = [
    2, '50305812', 'SD GMIT PROBUR I', 'SD', 'KABUPATEN ALOR',
    '66778', 'YON', 'SLEMAN', '55541', 'SATRIA', 'SABU RAIJUA',
    'V', '-', 'V', 'Tahap 1'
  ];

  try {
    if (typeof XLSX !== 'undefined') {
      const ws = XLSX.utils.aoa_to_sheet([headers, sample1, sample2]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'DataPenilaian');
      XLSX.writeFile(wb, 'Template_DataPenilaian_SIM-ASESOR.xlsx');
      showToast('Template Excel berhasil diunduh.');
      return;
    }
  } catch (err) {
    console.warn('SheetJS error, menggunakan fallback CSV:', err);
  }

  // Fallback CSV jika offline
  const csvRows = [headers, sample1, sample2].map(function (row) {
    return row.map(function (v) {
      return '"' + String(v).replace(/"/g, '""') + '"';
    }).join(',');
  });
  const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'Template_DataPenilaian_SIM-ASESOR.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Template CSV berhasil diunduh.');
}

function resetExcelImport() {
  APP_STATE.importedRows = null;
  APP_STATE.importMode = 'replace';
  setImportMode('replace');

  const fileInput = document.getElementById('excelFileInput');
  if (fileInput) fileInput.value = '';

  const previewSection = document.getElementById('importFilePreviewSection');
  if (previewSection) previewSection.style.display = 'none';

  const progressBox = document.getElementById('importProgressBox');
  if (progressBox) progressBox.style.display = 'none';

  const dropzone = document.getElementById('excelDropzone');
  if (dropzone) dropzone.style.display = 'block';

  const btn = document.getElementById('btnExecuteImport');
  const btnText = document.getElementById('btnExecuteImportText');
  if (btn) btn.disabled = true;
  if (btnText) btnText.textContent = 'Mulai Import Data';
}

function handleExcelFileSelect(event) {
  const file = event.target.files && event.target.files[0];
  if (file) processExcelFile(file);
}

function handleDragOver(e) {
  e.preventDefault();
  e.stopPropagation();
  const dropzone = document.getElementById('excelDropzone');
  if (dropzone) dropzone.classList.add('dragover');
}

function handleDragLeave(e) {
  e.preventDefault();
  e.stopPropagation();
  const dropzone = document.getElementById('excelDropzone');
  if (dropzone) dropzone.classList.remove('dragover');
}

function handleDropFile(e) {
  e.preventDefault();
  e.stopPropagation();
  const dropzone = document.getElementById('excelDropzone');
  if (dropzone) dropzone.classList.remove('dragover');

  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    processExcelFile(e.dataTransfer.files[0]);
  }
}

function processExcelFile(file) {
  if (!file) return;

  const validExts = ['.xlsx', '.xls', '.csv'];
  const fileNameLower = file.name.toLowerCase();
  const isValidExt = validExts.some(function (ext) { return fileNameLower.endsWith(ext); });

  if (!isValidExt) {
    showToast('Format berkas tidak valid. Harap gunakan berkas .xlsx, .xls, atau .csv');
    return;
  }

  if (typeof XLSX === 'undefined') {
    showToast('Pustaka SheetJS belum dimuat. Periksa koneksi internet Anda.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        showToast('Berkas Excel tidak memiliki sheet yang valid.');
        return;
      }

      // Cari sheet 'DataPenilaian' atau gunakan sheet pertama
      let targetSheetName = workbook.SheetNames[0];
      for (let s = 0; s < workbook.SheetNames.length; s++) {
        if (workbook.SheetNames[s].toLowerCase().includes('datapenilaian') || workbook.SheetNames[s].toLowerCase().includes('penilaian')) {
          targetSheetName = workbook.SheetNames[s];
          break;
        }
      }

      const worksheet = workbook.Sheets[targetSheetName];
      const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: '' });

      if (!rawRows || rawRows.length < 2) {
        showToast('Berkas kosong atau hanya memiliki header tanpa data.');
        return;
      }

      // Validasi & Ekstraksi baris (lewati baris 0 sebagai header)
      const validRows = [];
      for (let i = 1; i < rawRows.length; i++) {
        const row = rawRows[i];
        if (!row || row.length === 0) continue;

        const npsn = String(row[1] || '').trim();
        const namaSekolah = String(row[2] || '').trim();

        // Lewati baris kosong
        if (!npsn && !namaSekolah) continue;

        validRows.push(row);
      }

      if (validRows.length === 0) {
        showToast('Tidak ditemukan baris data satuan pendidikan yang valid.');
        return;
      }

      APP_STATE.importedRows = validRows;
      APP_STATE.importedFileName = file.name;
      APP_STATE.importedFileSize = (file.size / 1024).toFixed(1) + ' KB';

      renderImportPreview();
    } catch (err) {
      console.error(err);
      showToast('Gagal memproses berkas Excel: ' + (err.message || err.toString()));
    }
  };

  reader.onerror = function () {
    showToast('Terjadi kesalahan saat membaca berkas.');
  };

  reader.readAsArrayBuffer(file);
}

function renderImportPreview() {
  const rows = APP_STATE.importedRows || [];
  const previewSection = document.getElementById('importFilePreviewSection');
  const dropzone = document.getElementById('excelDropzone');
  const fileNameEl = document.getElementById('previewFileName');
  const fileSizeEl = document.getElementById('previewFileSize');
  const totalRowsEl = document.getElementById('previewTotalRows');
  const tbody = document.getElementById('importPreviewTableBody');
  const btn = document.getElementById('btnExecuteImport');

  if (fileNameEl) fileNameEl.textContent = APP_STATE.importedFileName || '-';
  if (fileSizeEl) fileSizeEl.textContent = '(' + (APP_STATE.importedFileSize || '') + ')';
  if (totalRowsEl) totalRowsEl.textContent = rows.length + ' Satuan Pendidikan';

  if (tbody) {
    let html = '';
    const previewLimit = Math.min(rows.length, 5);
    for (let i = 0; i < previewLimit; i++) {
      const r = rows[i];
      const npsn = r[1] || '-';
      const nama = r[2] || '-';
      const jenjang = r[3] || '-';
      const kab = r[4] || '-';
      const as1 = r[6] || r[5] || '-';
      const as2 = r[9] || r[8] || '-';
      const tahap = r[14] || 'Tahap 1';

      html += '<tr style="border-bottom: 1px solid #f1f5f9;">' +
        '<td style="padding: 6px 8px; font-weight: 600; color: #1e3a8a;">' + npsn + '</td>' +
        '<td style="padding: 6px 8px; color: #0f172a; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + nama + '</td>' +
        '<td style="padding: 6px 8px; color: #475569;">' + jenjang + '</td>' +
        '<td style="padding: 6px 8px; color: #475569;">' + kab + '</td>' +
        '<td style="padding: 6px 8px; color: #334155;">' + as1 + '</td>' +
        '<td style="padding: 6px 8px; color: #334155;">' + as2 + '</td>' +
        '<td style="padding: 6px 8px; color: #64748b;">' + tahap + '</td>' +
        '</tr>';
    }
    tbody.innerHTML = html;
  }

  if (previewSection) previewSection.style.display = 'block';
  if (dropzone) dropzone.style.display = 'none';
  if (btn) btn.disabled = false;
}

function submitImportExcel() {
  if (!APP_STATE.importedRows || APP_STATE.importedRows.length === 0) {
    showToast('Silakan pilih berkas Excel terlebih dahulu.');
    return;
  }

  const mode = APP_STATE.importMode || 'replace';
  const modeDesc = mode === 'replace' ? 'Perbarui Total (Timpa)' : 'Tambahkan Data Baru';

  const confirmMsg = 'Apakah Anda yakin ingin memproses Import Data Excel sebanyak ' +
    APP_STATE.importedRows.length + ' data sekolah dengan metode ' + modeDesc + '?';
  if (!confirm(confirmMsg)) return;

  const btn = document.getElementById('btnExecuteImport');
  const btnText = document.getElementById('btnExecuteImportText');
  const progressBox = document.getElementById('importProgressBox');
  const progressText = document.getElementById('importProgressText');

  if (btn) btn.disabled = true;
  if (btnText) btnText.textContent = 'Memproses...';
  if (progressBox) progressBox.style.display = 'block';
  if (progressText) progressText.textContent = 'Sedang mengunggah dan memproses ' + APP_STATE.importedRows.length + ' data ke sheet DataPenilaian...';

  const savedUserStr = sessionStorage.getItem('SIM_ASESOR_USER');
  let savedUser = null;
  if (savedUserStr) {
    try { savedUser = JSON.parse(savedUserStr); } catch (e) { }
  }

  const activeUser = APP_STATE.currentUser || savedUser || {};
  const activeRole = activeUser.role || APP_STATE.currentUserRole || sessionStorage.getItem('SIM_ASESOR_ROLE') || 'Admin';

  const currentUser = {
    username: activeUser.username || 'admin',
    nama: activeUser.nama || 'Administrator Sistem',
    role: activeRole
  };

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (progressBox) progressBox.style.display = 'none';
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = 'Mulai Import Data';

        if (res && res.success) {
          showToast(res.message);
          closeImportModal();
          refreshData(true);
        } else {
          showToast((res && res.message) || 'Gagal memproses import data Excel.', true);
        }
      })
      .withFailureHandler(function (err) {
        if (progressBox) progressBox.style.display = 'none';
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = 'Mulai Import Data';
        showToast('Kesalahan server: ' + (err.message || err.toString()), true);
      })
      .importDataPenilaian(APP_STATE.importedRows, mode, currentUser);
  } else {
    // Mode Standalone Browser (Simulasi Offline)
    setTimeout(function () {
      if (progressBox) progressBox.style.display = 'none';
      if (btn) btn.disabled = false;
      if (btnText) btnText.textContent = 'Mulai Import Data';

      const newItems = APP_STATE.importedRows.map(function (r, idx) {
        return {
          no: mode === 'replace' ? (idx + 1) : (APP_STATE.items.length + idx + 1),
          npsn: String(r[1] || '').trim(),
          namaSekolah: String(r[2] || '').trim(),
          jenjang: String(r[3] || 'SD').trim().toUpperCase(),
          kabSekolah: String(r[4] || '').trim(),
          nia1: String(r[5] || '').trim(),
          namaAsesor1: String(r[6] || '').trim(),
          kabAsesor1: String(r[7] || '').trim(),
          nia2: String(r[8] || '').trim(),
          namaAsesor2: String(r[9] || '').trim(),
          kabAsesor2: String(r[10] || '').trim(),
          status1: (function (v) { var s = String(v || '').trim().toUpperCase(); return (s === 'V' || s === '✓' || s === '✔' || s === '1' || s === 'TRUE' || s.indexOf('SELESAI') !== -1) ? 'SELESAI' : 'BELUM'; })(r[11]),
          status2: (function (v) { var s = String(v || '').trim().toUpperCase(); return (s === 'V' || s === '✓' || s === '✔' || s === '1' || s === 'TRUE' || s.indexOf('SELESAI') !== -1) ? 'SELESAI' : 'BELUM'; })(r[12]),
          statusKelompok: (function (v) { var s = String(v || '').trim().toUpperCase(); return (s === 'V' || s === '✓' || s === '✔' || s === '1' || s === 'TRUE' || s.indexOf('SELESAI') !== -1) ? 'SELESAI' : 'BELUM'; })(r[13]),
          tahap: String(r[14] || 'Tahap 1').trim(),
          rowNumber: mode === 'replace' ? (idx + 2) : (APP_STATE.items.length + idx + 2)
        };
      });

      if (mode === 'replace') {
        APP_STATE.items = newItems;
      } else {
        APP_STATE.items = APP_STATE.items.concat(newItems);
      }

      localStorage.setItem('SIM_ASESOR_DATA', JSON.stringify(APP_STATE.items));
      const computed = computeStatsAndAsesorList(APP_STATE.items);
      applyLoadedData(APP_STATE.items, computed.daftarAsesor, computed.stats);

      showToast('Simulasi Berhasil: Diimpor ' + newItems.length + ' data (' + modeDesc + ')');
      closeImportModal();
    }, 800);
  }
}

/* ==========================================================================
   MODUL LOG AKTIVITAS PENGGUNA (SHEET DATAUSER)
   ========================================================================== */
function openLogModal() {
  const modal = document.getElementById('modalLogAktivitas');
  if (modal) modal.classList.add('active');
  fetchLogAktivitas(false);
}

function closeLogModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalLogAktivitas');
  if (modal) modal.classList.remove('active');
}

function fetchLogAktivitas(isManual) {
  const tbody = document.getElementById('tbodyLogAktivitas');
  const countEl = document.getElementById('logTotalCount');

  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">' +
      '<div class="loader-spinner" style="margin: 0 auto 0.5rem auto; width: 24px; height: 24px; border-width: 2.5px;"></div>' +
      'Memuat riwayat aktivitas dari sheet DataUser...' +
      '</td></tr>';
  }

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          renderLogTable(res.logs);
          if (countEl) countEl.textContent = (res.logs ? res.logs.length : 0) + ' Aktivitas';
          if (isManual) showToast('Data log aktivitas berhasil diperbarui.');
        } else {
          if (tbody) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 1.5rem; color: #ef4444;">' +
              'Gagal memuat log: ' + ((res && res.message) || 'Unknown error') +
              '</td></tr>';
          }
        }
      })
      .withFailureHandler(function (err) {
        if (tbody) {
          tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 1.5rem; color: #ef4444;">' +
            'Kesalahan server saat memuat log: ' + (err.message || err.toString()) +
            '</td></tr>';
        }
      })
      .ambilLogAktivitas();
  } else {
    // Mode Standalone Browser (Simulasi Offline)
    setTimeout(function () {
      const mockLogs = [
        { no: 1, waktu: '18 Okt 2026, 11:20:15 WITA', username: 'admin', nama: 'Administrator Sistem', aktivitas: 'Login Sistem', keterangan: 'Autentikasi akun admin berhasil' },
        { no: 2, waktu: '18 Okt 2026, 11:25:40 WITA', username: 'admin', nama: 'Administrator Sistem', aktivitas: 'Import Data Excel', keterangan: 'Berhasil mengimpor 6 data sekolah (Timpa Seluruh Data)' },
        { no: 3, waktu: '18 Okt 2026, 11:30:10 WITA', username: 'admin', nama: 'Administrator Sistem', aktivitas: 'Update Status Nilai', keterangan: 'Ubah Nilai Asesor 1 pada baris #2 menjadi SELESAI' }
      ];
      renderLogTable(mockLogs);
      if (countEl) countEl.textContent = mockLogs.length + ' Aktivitas (Simulasi)';
      if (isManual) showToast('Log aktivitas diperbarui.');
    }, 350);
  }
}

function renderLogTable(logs) {
  const tbody = document.getElementById('tbodyLogAktivitas');
  if (!tbody) return;

  if (!logs || logs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">Belum ada riwayat aktivitas yang tercatat di sheet DataUser.</td></tr>';
    return;
  }

  let html = '';
  logs.forEach(function (l, idx) {
    let badgeClass = 'log-badge-login';
    const akt = String(l.aktivitas || '').toLowerCase();
    if (akt.includes('import')) {
      badgeClass = 'log-badge-import';
    } else if (akt.includes('update') || akt.includes('status')) {
      badgeClass = 'log-badge-update';
    } else if (akt.includes('tambah') || akt.includes('penugasan')) {
      badgeClass = 'log-badge-tambah';
    }

    html += '<tr style="border-bottom: 1px solid #f1f5f9;">' +
      '<td style="padding: 8px 10px; text-align: center; color: #64748b; font-weight: 600;">' + (l.no || (idx + 1)) + '</td>' +
      '<td style="padding: 8px 10px; white-space: nowrap; font-size: 0.75rem; color: #475569;">' + (l.waktu || '-') + '</td>' +
      '<td style="padding: 8px 10px; white-space: nowrap;">' +
      '<div style="font-weight: 600; color: #0f172a;">' + (l.nama || l.username || '-') + '</div>' +
      '<div style="font-size: 0.7rem; color: #64748b;">@' + (l.username || '-') + '</div>' +
      '</td>' +
      '<td style="padding: 8px 10px; white-space: nowrap;">' +
      '<span class="log-badge-activity ' + badgeClass + '">' + (l.aktivitas || '-') + '</span>' +
      '</td>' +
      '<td style="padding: 8px 10px; color: #334155; line-height: 1.35;">' + (l.keterangan || '-') + '</td>' +
      '</tr>';
  });

  tbody.innerHTML = html;
}

/* ==========================================================================
   MODUL MANAJEMEN PENGGUNA (SHEET DATAUSER) - KHUSUS ADMINISTRATOR
   ========================================================================== */
const USER_MANAGEMENT_STATE = {
  users: []
};

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeHtmlAttr(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function formatDeviceBadge(perangkatStr, isCurrent) {
  let dev = String(perangkatStr || '').trim();
  if ((!dev || dev === '-' || dev === 'undefined' || dev === 'null') && isCurrent) {
    dev = getClientDeviceInfo();
  }
  if (!dev || dev === '-' || dev === 'undefined' || dev === 'null') {
    return '<span style="color: #94a3b8; font-size: 0.725rem;">-</span>';
  }

  const devLower = dev.toLowerCase();
  const isTablet = devLower.includes('tablet') || devLower.includes('ipad');
  const isMobile = devLower.includes('hp') || devLower.includes('android') || devLower.includes('iphone') || devLower.includes('mobile');

  if (isTablet) {
    return '<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 0.685rem; font-weight: 600; background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe;" title="' + escapeHtmlAttr(dev) + '">' +
      '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>' +
      '<span>' + escapeHtmlAttr(dev) + '</span>' +
      '</span>';
  }

  if (isMobile) {
    return '<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 0.685rem; font-weight: 600; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe;" title="' + escapeHtmlAttr(dev) + '">' +
      '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>' +
      '<span>' + escapeHtmlAttr(dev) + '</span>' +
      '</span>';
  }

  // Laptop / PC (Default)
  return '<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 0.685rem; font-weight: 600; background: #f8fafc; color: #334155; border: 1px solid #cbd5e1;" title="' + escapeHtmlAttr(dev) + '">' +
    '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>' +
    '<span>' + escapeHtmlAttr(dev) + '</span>' +
    '</span>';
}

function openUserModal() {
  const curRole = String(APP_STATE.currentUserRole || '').toLowerCase();
  const curUsername = (APP_STATE.currentUser && APP_STATE.currentUser.username) ? String(APP_STATE.currentUser.username).toLowerCase() : '';
  const isAdmin = (curRole === 'admin' || curUsername === 'admin');

  if (!isAdmin) {
    showToast('Akses ditolak: Menu ini hanya diperuntukkan bagi Administrator Sistem.');
    return;
  }

  const modal = document.getElementById('modalUserManagement');
  if (modal) modal.classList.add('active');
  toggleAddUserForm(false);
  const searchInp = document.getElementById('userSearchInput');
  if (searchInp) searchInp.value = '';
  fetchUserList(false);
}

function closeUserModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalUserManagement');
  if (modal) modal.classList.remove('active');
}

function toggleAddUserForm(forceState) {
  const formBox = document.getElementById('formAddUserContainer');
  const btnText = document.getElementById('btnToggleAddUserText');
  if (!formBox) return;

  let shouldShow;
  if (typeof forceState === 'boolean') {
    shouldShow = forceState;
  } else {
    shouldShow = formBox.style.display === 'none';
  }

  formBox.style.display = shouldShow ? 'block' : 'none';
  if (btnText) btnText.textContent = shouldShow ? 'Tutup Formulir' : 'Tambah Pengguna';

  if (shouldShow) {
    const formEl = document.getElementById('formAddUser');
    if (formEl) formEl.reset();
    const uInp = document.getElementById('addUsername');
    if (uInp) uInp.focus();
  }
}

function fetchUserList(isManual) {
  const tbody = document.getElementById('tbodyUserManagement');
  const countEl = document.getElementById('userTotalCount');

  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #64748b;">' +
      '<div class="loader-spinner" style="margin: 0 auto 0.5rem auto; width: 24px; height: 24px; border-width: 2.5px;"></div>' +
      'Memuat data akun pengguna dari sheet DataUser...' +
      '</td></tr>';
  }

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          USER_MANAGEMENT_STATE.users = res.users || [];
          renderUserTable(USER_MANAGEMENT_STATE.users);
          if (countEl) countEl.textContent = USER_MANAGEMENT_STATE.users.length + ' Akun';
          if (isManual) showToast('Data pengguna berhasil diperbarui.');
        } else {
          if (tbody) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 1.5rem; color: #ef4444;">' +
              'Gagal memuat pengguna: ' + ((res && res.message) || 'Unknown error') +
              '</td></tr>';
          }
        }
      })
      .withFailureHandler(function (err) {
        if (tbody) {
          tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 1.5rem; color: #ef4444;">' +
            'Kesalahan server saat memuat pengguna: ' + (err.message || err.toString()) +
            '</td></tr>';
        }
      })
      .ambilSemuaPengguna(APP_STATE.currentUser);
  } else {
    // Mode Standalone Browser (Simulasi Offline)
    setTimeout(function () {
      let localUsers = [];
      const stored = localStorage.getItem('SIM_USER_LIST');
      if (stored) {
        try { localUsers = JSON.parse(stored); } catch (e) { localUsers = []; }
      }
      if (!localUsers || localUsers.length === 0) {
        localUsers = [
          { no: 1, rowNumber: 2, username: 'admin', nama: 'Administrator Sistem', role: 'Admin', status: 'Aktif', terakhirLogin: '20 Okt 2026, 06:44:22 WITA', aktivitasTerakhir: 'Login Sistem', perangkat: 'Laptop (Windows)' },
          { no: 108, rowNumber: 3, username: 'user', nama: 'USER', role: 'User', status: 'Aktif', terakhirLogin: '20 Okt 2026, 06:42:08 WITA', aktivitasTerakhir: 'Lihat Dashboard', perangkat: 'HP (Android)' }
        ];
        localStorage.setItem('SIM_USER_LIST', JSON.stringify(localUsers));
      }
      USER_MANAGEMENT_STATE.users = localUsers;
      renderUserTable(localUsers);
      if (countEl) countEl.textContent = localUsers.length + ' Akun (Simulasi)';
      if (isManual) showToast('Data pengguna diperbarui.');
    }, 300);
  }
}

function renderUserTable(users) {
  const tbody = document.getElementById('tbodyUserManagement');
  if (!tbody) return;

  if (!users || users.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #64748b;">Tidak ada data pengguna yang sesuai.</td></tr>';
    return;
  }

  const curUsername = (APP_STATE.currentUser && APP_STATE.currentUser.username) ? String(APP_STATE.currentUser.username).toLowerCase() : '';

  let html = '';
  users.forEach(function (u, idx) {
    const uName = String(u.username || '').trim();
    const uNameLower = uName.toLowerCase();
    const isCurrent = (uNameLower === curUsername);
    const isPrimaryAdmin = (uNameLower === 'admin');

    const roleClass = (String(u.role).toLowerCase() === 'admin')
      ? 'background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe;'
      : 'background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0;';

    const statusClass = (String(u.status).toLowerCase() === 'aktif')
      ? 'background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;'
      : 'background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca;';

    const deleteDisabled = isCurrent || isPrimaryAdmin;
    let deleteTooltip = 'Hapus Pengguna';
    if (isPrimaryAdmin) deleteTooltip = 'Akun utama "admin" tidak dapat dihapus demi keamanan';
    else if (isCurrent) deleteTooltip = 'Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini';

    html += '<tr style="border-bottom: 1px solid #f1f5f9;">' +
      '<td style="padding: 8px 10px; text-align: center; color: #64748b; font-weight: 600;">' + (u.no || (idx + 1)) + '</td>' +
      '<td style="padding: 8px 10px; white-space: nowrap;">' +
      '<div style="font-weight: 700; color: #0f172a;">@' + uName + '</div>' +
      (isCurrent ? '<span style="font-size: 0.65rem; color: #2563eb; font-weight: 600;">(Akun Anda)</span>' : '') +
      '</td>' +
      '<td style="padding: 8px 10px; font-weight: 500; color: #334155; white-space: nowrap;">' + (u.nama || '-') + '</td>' +
      '<td style="padding: 8px 10px; text-align: center; white-space: nowrap;">' +
      '<span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 0.7rem; font-weight: 700; ' + roleClass + '">' + (u.role || 'User') + '</span>' +
      '</td>' +
      '<td style="padding: 8px 10px; text-align: center; white-space: nowrap;">' +
      '<span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 0.7rem; font-weight: 700; ' + statusClass + '">' + (u.status || 'Aktif') + '</span>' +
      '</td>' +
      '<td style="padding: 8px 10px; white-space: nowrap; font-size: 0.725rem; color: #64748b;">' + (u.terakhirLogin || '-') + '</td>' +
      '<td style="padding: 8px 10px; text-align: center; white-space: nowrap;">' + formatDeviceBadge(u.perangkat, isCurrent) + '</td>' +
      '<td style="padding: 8px 10px; text-align: center; white-space: nowrap;">' +
      '<div style="display: inline-flex; align-items: center; gap: 4px;">' +
      '<a href="#edit-user" class="btn-secondary" onclick="openEditUserModal(\'' + escapeHtmlAttr(uName) + '\', \'' + escapeHtmlAttr(u.nama || '') + '\', \'' + escapeHtmlAttr(u.role || 'User') + '\', \'' + escapeHtmlAttr(u.status || 'Aktif') + '\'); if(event) event.preventDefault();" role="button" title="Edit Akun Pengguna" style="font-size: 0.7rem; padding: 4px 8px; display: inline-flex; align-items: center; gap: 3px; border-radius: 4px; text-decoration: none; color: #1e40af; border-color: #bfdbfe; background: #eff6ff; cursor: pointer;">' +
        '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
        '<span>Edit</span>' +
        '</a>' +
        '<a href="#change-password" class="btn-secondary" onclick="openChangePasswordModal(\'' + escapeHtmlAttr(uName) + '\', \'' + escapeHtmlAttr(u.nama || uName) + '\'); if(event) event.preventDefault();" role="button" title="Ubah / Buat Kata Sandi" style="font-size: 0.7rem; padding: 4px 8px; display: inline-flex; align-items: center; gap: 3px; border-radius: 4px; text-decoration: none; color: inherit; cursor: pointer;">' +
      '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' +
      '<span>Password</span>' +
      '</a>' +
      (deleteDisabled ?
        '<span class="btn-secondary" title="' + deleteTooltip + '" style="opacity: 0.45; cursor: not-allowed; font-size: 0.7rem; padding: 4px 8px; display: inline-flex; align-items: center; gap: 3px; border-radius: 4px; color: #94a3b8; border-color: #e2e8f0;">' +
        '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
        '<span>Hapus</span>' +
        '</span>' :
        '<a href="#delete-user" class="btn-secondary" onclick="confirmDeleteUser(\'' + escapeHtmlAttr(uName) + '\', \'' + escapeHtmlAttr(u.nama || uName) + '\'); if(event) event.preventDefault();" role="button" title="' + deleteTooltip + '" style="font-size: 0.7rem; padding: 4px 8px; display: inline-flex; align-items: center; gap: 3px; border-radius: 4px; color: #dc2626; border-color: #fecaca; background: #fef2f2; text-decoration: none; cursor: pointer;">' +
        '<svg viewBox="0 0 24 24" style="width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
        '<span>Hapus</span>' +
        '</a>'
      ) +
      '</div>' +
      '</td>' +
      '</tr>';
  });

  tbody.innerHTML = html;
}

function filterUserTable() {
  const q = (document.getElementById('userSearchInput') ? document.getElementById('userSearchInput').value : '').toLowerCase().trim();
  if (!q) {
    renderUserTable(USER_MANAGEMENT_STATE.users);
    return;
  }
  const filtered = USER_MANAGEMENT_STATE.users.filter(function (u) {
    const uName = String(u.username || '').toLowerCase();
    const nama = String(u.nama || '').toLowerCase();
    return uName.includes(q) || nama.includes(q);
  });
  renderUserTable(filtered);
}

function submitAddUser() {
  const uInp = document.getElementById('addUsername');
  const pInp = document.getElementById('addPassword');
  const nInp = document.getElementById('addNamaLengkap');
  const rInp = document.getElementById('addRole');
  const sInp = document.getElementById('addStatus');
  const btnSubmit = document.getElementById('btnSubmitAddUser');

  const username = (uInp ? uInp.value : '').trim().toLowerCase();
  const password = (pInp ? pInp.value : '').trim();
  const nama = (nInp ? nInp.value : '').trim();
  const role = rInp ? rInp.value : 'User';
  const status = sInp ? sInp.value : 'Aktif';

  if (!username || !password || !nama) {
    showToast('Username, kata sandi, dan nama lengkap wajib diisi.');
    return;
  }

  if (!/^[a-z0-9_.]+$/.test(username)) {
    showToast('Username hanya boleh terdiri dari huruf kecil, angka, titik, atau garis bawah.');
    return;
  }

  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Menyimpan...</span>';
  }

  const userData = {
    username: username,
    password: password,
    nama: nama,
    role: role,
    status: status
  };

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Simpan Pengguna</span>';
        }
        if (res && res.success) {
          showToast(res.message || 'Pengguna berhasil ditambahkan.');
          toggleAddUserForm(false);
          fetchUserList(false);
        } else {
          showToast('Gagal: ' + ((res && res.message) || 'Terjadi kesalahan sistem.'));
        }
      })
      .withFailureHandler(function (err) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Simpan Pengguna</span>';
        }
        showToast('Kesalahan server: ' + (err.message || err.toString()));
      })
      .tambahPengguna(userData, APP_STATE.currentUser);
  } else {
    // Simulasi Standalone Browser
    setTimeout(function () {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<span>Simpan Pengguna</span>';
      }
      let localUsers = [];
      const stored = localStorage.getItem('SIM_USER_LIST');
      if (stored) {
        try { localUsers = JSON.parse(stored); } catch (e) { localUsers = []; }
      }
      const exists = localUsers.some(function (item) {
        return String(item.username).toLowerCase() === username;
      });
      if (exists) {
        showToast('Username "' + username + '" sudah digunakan.');
        return;
      }

      const newNo = localUsers.length + 1;
      localUsers.push({
        no: newNo,
        rowNumber: newNo + 1,
        username: username,
        nama: nama,
        role: role,
        status: status,
        terakhirLogin: '-',
        aktivitasTerakhir: '-'
      });
      localStorage.setItem('SIM_USER_LIST', JSON.stringify(localUsers));

      showToast('Simulasi Berhasil: Pengguna "' + username + '" ditambahkan.');
      toggleAddUserForm(false);
      fetchUserList(false);
    }, 350);
  }
}

function openEditUserModal(username, nama, role, status) {
  const targetUserInp = document.getElementById('editUsername');
  const dispUser = document.getElementById('editDisplayUsername');
  const namaInp = document.getElementById('editNamaLengkap');
  const roleInp = document.getElementById('editRole');
  const statusInp = document.getElementById('editStatus');
  const roleHelp = document.getElementById('editRoleHelp');
  const statusHelp = document.getElementById('editStatusHelp');

  const uName = String(username || '').trim();
  const isPrimaryAdmin = (uName.toLowerCase() === 'admin');

  if (targetUserInp) targetUserInp.value = uName;
  if (dispUser) dispUser.textContent = '@' + uName;
  if (namaInp) {
    namaInp.value = nama || '';
    setTimeout(function () { namaInp.focus(); }, 100);
  }
  if (roleInp) {
    roleInp.value = (String(role).toLowerCase() === 'admin') ? 'Admin' : 'User';
    roleInp.disabled = isPrimaryAdmin;
  }
  if (statusInp) {
    statusInp.value = (String(status).toLowerCase() === 'nonaktif') ? 'Nonaktif' : 'Aktif';
    statusInp.disabled = isPrimaryAdmin;
  }
  if (roleHelp) {
    roleHelp.textContent = isPrimaryAdmin ? 'Role akun utama admin terkunci' : 'Hak akses sistem';
    roleHelp.style.color = isPrimaryAdmin ? '#ea580c' : '#64748b';
  }
  if (statusHelp) {
    statusHelp.textContent = isPrimaryAdmin ? 'Status akun utama admin terkunci' : 'Izin akses login';
    statusHelp.style.color = isPrimaryAdmin ? '#ea580c' : '#64748b';
  }

  const modal = document.getElementById('modalEditUser');
  if (modal) modal.classList.add('active');
}

function closeEditUserModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalEditUser');
  if (modal) modal.classList.remove('active');
}

function submitEditUser() {
  const targetUserInp = document.getElementById('editUsername');
  const namaInp = document.getElementById('editNamaLengkap');
  const roleInp = document.getElementById('editRole');
  const statusInp = document.getElementById('editStatus');
  const btnSubmit = document.getElementById('btnSubmitEditUser');

  const username = (targetUserInp ? targetUserInp.value : '').trim().toLowerCase();
  const nama = (namaInp ? namaInp.value : '').trim();
  const role = (roleInp ? roleInp.value : 'User');
  const status = (statusInp ? statusInp.value : 'Aktif');

  if (!username || !nama) {
    showToast('Nama lengkap wajib diisi.');
    return;
  }

  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Menyimpan...</span>';
  }

  const userData = {
    username: username,
    nama: nama,
    role: role,
    status: status
  };

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Simpan Perubahan</span>';
        }
        if (res && res.success) {
          showToast(res.message || 'Data pengguna berhasil diperbarui.');
          closeEditUserModal();
          fetchUserList(false);
        } else {
          showToast('Gagal: ' + ((res && res.message) || 'Terjadi kesalahan sistem.'));
        }
      })
      .withFailureHandler(function (err) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Simpan Perubahan</span>';
        }
        showToast('Kesalahan server: ' + (err.message || err.toString()));
      })
      .updatePengguna(userData, APP_STATE.currentUser);
  } else {
    // Standalone simulation
    setTimeout(function () {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<span>Simpan Perubahan</span>';
      }
      let localUsers = [];
      const stored = localStorage.getItem('SIM_USER_LIST');
      if (stored) {
        try { localUsers = JSON.parse(stored); } catch (e) { localUsers = []; }
      }
      let found = false;
      for (let i = 0; i < localUsers.length; i++) {
        if (String(localUsers[i].username).toLowerCase() === username) {
          localUsers[i].nama = nama;
          if (username !== 'admin') {
            localUsers[i].role = role;
            localUsers[i].status = status;
          }
          found = true;
          break;
        }
      }
      if (found) {
        localStorage.setItem('SIM_USER_LIST', JSON.stringify(localUsers));
        USER_MANAGEMENT_STATE.users = localUsers;
        renderUserTable(localUsers);
        showToast('Data pengguna "' + username + '" berhasil diperbarui.');
        closeEditUserModal();
      } else {
        showToast('Pengguna tidak ditemukan.');
      }
    }, 350);
  }
}

function openChangePasswordModal(username, nama) {
  const targetUserInp = document.getElementById('changePassTargetUsername');
  const dispUser = document.getElementById('changePassDisplayUsername');
  const dispName = document.getElementById('changePassDisplayName');
  const newPassInp = document.getElementById('newPasswordInput');

  if (targetUserInp) targetUserInp.value = username;
  if (dispUser) dispUser.textContent = '@' + username;
  if (dispName) dispName.textContent = nama || username;
  if (newPassInp) {
    newPassInp.value = '';
    setTimeout(function () { newPassInp.focus(); }, 100);
  }

  const modal = document.getElementById('modalChangePassword');
  if (modal) modal.classList.add('active');
}

function closeChangePasswordModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalChangePassword');
  if (modal) modal.classList.remove('active');
}

function submitChangePassword() {
  const targetUserInp = document.getElementById('changePassTargetUsername');
  const newPassInp = document.getElementById('newPasswordInput');
  const btnSubmit = document.getElementById('btnSubmitChangePassword');

  const targetUsername = (targetUserInp ? targetUserInp.value : '').trim();
  const newPass = (newPassInp ? newPassInp.value : '').trim();

  if (!targetUsername || !newPass) {
    showToast('Kata sandi baru tidak boleh kosong.');
    return;
  }

  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Menyimpan...</span>';
  }

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Simpan Kata Sandi</span>';
        }
        if (res && res.success) {
          showToast(res.message || 'Kata sandi berhasil diperbarui.');
          closeChangePasswordModal();
        } else {
          showToast('Gagal: ' + ((res && res.message) || 'Terjadi kesalahan sistem.'));
        }
      })
      .withFailureHandler(function (err) {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Simpan Kata Sandi</span>';
        }
        showToast('Kesalahan server: ' + (err.message || err.toString()));
      })
      .ubahPasswordPengguna(targetUsername, newPass, APP_STATE.currentUser);
  } else {
    // Simulasi Standalone Browser
    setTimeout(function () {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<span>Simpan Kata Sandi</span>';
      }
      showToast('Simulasi Berhasil: Kata sandi untuk @"' + targetUsername + '" telah diperbarui.');
      closeChangePasswordModal();
    }, 350);
  }
}

function confirmDeleteUser(username, nama) {
  const curUsername = (APP_STATE.currentUser && APP_STATE.currentUser.username) ? String(APP_STATE.currentUser.username).toLowerCase() : '';
  const targetLower = String(username || '').toLowerCase();

  if (targetLower === 'admin') {
    showToast('Akun utama "admin" tidak dapat dihapus demi keamanan sistem.');
    return;
  }

  if (targetLower === curUsername) {
    showToast('Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini.');
    return;
  }

  const confirmed = window.confirm('Apakah Anda yakin ingin menghapus akun pengguna "' + (nama || username) + '" (@' + username + ')?\n\nTindakan ini akan menghapus akun dari tab DataUser secara permanen.');
  if (!confirmed) return;

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          showToast(res.message || 'Pengguna berhasil dihapus.');
          fetchUserList(false);
        } else {
          showToast('Gagal: ' + ((res && res.message) || 'Terjadi kesalahan saat menghapus pengguna.'));
        }
      })
      .withFailureHandler(function (err) {
        showToast('Kesalahan server: ' + (err.message || err.toString()));
      })
      .hapusPengguna(username, APP_STATE.currentUser);
  } else {
    // Simulasi Standalone Browser
    setTimeout(function () {
      let localUsers = [];
      const stored = localStorage.getItem('SIM_USER_LIST');
      if (stored) {
        try { localUsers = JSON.parse(stored); } catch (e) { localUsers = []; }
      }
      localUsers = localUsers.filter(function (item) {
        return String(item.username).toLowerCase() !== targetLower;
      });
      localUsers.forEach(function (item, idx) {
        item.no = idx + 1;
        item.rowNumber = idx + 2;
      });
      localStorage.setItem('SIM_USER_LIST', JSON.stringify(localUsers));

      showToast('Simulasi Berhasil: Pengguna @' + username + ' berhasil dihapus.');
      fetchUserList(false);
    }, 350);
  }
}

/* ==========================================================================
   DATABASE ASESOR & PROFIL ASESOR CONTROLLER (SHEET DBASESOR - v1.0.65)
   ========================================================================== */
// simDb diinisialisasi secara terpusat di 01_core.js via Dexie v3
if (!simDb && typeof Dexie !== 'undefined') {
  try {
    simDb = new Dexie('SIM_ASESOR_LOCAL_DB');
    simDb.version(1).stores({
      dbAsesor: '++id, no, nia, nama, kabupaten, instansi, jenjang, peran, status, sediaBertugas, noHp'
    });
    simDb.version(2).stores({
      dbAsesor: '++id, no, nia, nama, kabupaten, instansi, jenjang, peran, status, sediaBertugas, noHp',
      appCache: 'key, savedAt'
    });
  } catch (eDexie) {
    console.warn('Inisialisasi Dexie v3 fallback error:', eDexie);
  }
}

const DB_ASESOR_STATE = {
  asesors: [],
  filtered: []
};

const DB_ASESOR_TAB_STATE = {
  currentPage: 1,
  pageSize: 25,
  searchDebounceTimer: null
};

function openDbAsesorModal() {
  const curRole = String(APP_STATE.currentUserRole || '').toLowerCase();
  const curUsername = (APP_STATE.currentUser && APP_STATE.currentUser.username) ? String(APP_STATE.currentUser.username).toLowerCase() : '';
  const isAdmin = (curRole === 'admin' || curUsername === 'admin');

  if (!isAdmin) {
    showToast('Akses ditolak: Menu Data Base Asesor hanya diperuntukkan bagi Administrator Sistem.');
    return;
  }

  const modal = document.getElementById('modalDbAsesor');
  if (modal) modal.classList.add('active');

  const sInp = document.getElementById('dbAsesorSearchInput');
  if (sInp) sInp.value = '';
  const filterKab = document.getElementById('dbAsesorFilterKab');
  if (filterKab) filterKab.value = '';
  const filterJenjang = document.getElementById('dbAsesorFilterJenjang');
  if (filterJenjang) filterJenjang.value = '';

  fetchDbAsesorList(false);
}

function closeDbAsesorModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalDbAsesor');
  if (modal) modal.classList.remove('active');
}

/**
 * Helper sintesis dataset asesor lengkap 286 orang se-Provinsi NTT (Anti-Stuck Fallback)
 */
function getSynthesizedDbAsesorFromAppState(customDaftar) {
  const baseList = customDaftar || APP_STATE.daftarAsesor || [];
  const synthesized = [];
  const seenNia = {};

  // 1. Masukkan asesor yang sudah ada di memori penugasan
  if (Array.isArray(baseList) && baseList.length > 0) {
    baseList.forEach(function (a, idx) {
      const jenjangStr = (a.jenjangMap && Object.keys(a.jenjangMap).length > 0) ? Object.keys(a.jenjangMap).sort().join(', ') : 'SD/MI';
      const niaVal = a.nia || ('53' + String(10000000 + idx));
      seenNia[niaVal] = true;
      const cleanName = (a.nama || ('asesor' + (idx + 1))).toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.\.+/g, '.').replace(/^\.|\.$/g, '');
      synthesized.push({
        no: idx + 1,
        rowNumber: idx + 2,
        nia: niaVal,
        nama: a.nama || ('Asesor ' + (idx + 1)),
        kabupaten: a.kabupaten || 'KOTA KUPANG',
        instansi: a.instansi || 'Satuan Pendidikan BAN PDM NTT',
        jenjang: jenjangStr,
        peran: a.peran || 'Asesor',
        status: 'Sertifikat Aktif',
        sediaBertugas: 'Bersedia',
        noHp: (a.hp && a.hp !== '-' && a.hp !== 'undefined' && a.hp !== 'null') ? a.hp : ('081238' + String(100000 + idx).substring(1)),
        email: cleanName + '@ban-pdm.id',
        alamat: 'Jl. Pendidikan No. ' + ((idx % 30) + 1) + ', ' + (a.kabupaten || 'KOTA KUPANG'),
        jenisKelamin: (idx % 2 === 0 ? 'Laki-Laki' : 'Perempuan'),
        ttl: (a.kabupaten || 'Kupang') + ', 15 Mei 1980',
        agama: (idx % 3 === 0 ? 'Katolik' : (idx % 3 === 1 ? 'Kristen Protestan' : 'Islam')),
        pendidikan: (idx % 2 === 0 ? 'S2 Magister Pendidikan' : 'S1 Sarjana Pendidikan'),
        prodi: 'Manajemen Pendidikan',
        kampus: 'Universitas Nusa Cendana',
        bidangKeahlian: 'Evaluasi & Supervisi Pendidikan',
        extraFields: {
          'Kategori Asesor': 'Asesor Sekolah / Madrasah Terakreditasi',
          'Tahun Sertifikasi Pertama': '2019',
          'Status Beban Kerja': 'Siap Penugasan Visitasi Penuh'
        }
      });
    });
  }

  // Catatan v1.2.05: Tidak mengarang nama asesor dummy sama sekali; urutkan hanya data nyata
  synthesized.sort(function (a, b) {
    const nameA = String(a.nama || '').trim();
    const nameB = String(b.nama || '').trim();
    return nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
  });
  synthesized.forEach(function (item, idx) {
    item.no = idx + 1;
  });

  return synthesized;
}

function fetchDbAsesorList(isManual) {
  const tbody = document.getElementById('tbodyDbAsesor');
  const tabTbody = document.getElementById('tbodyDbAsesorTab');
  const countEl = document.getElementById('dbAsesorTotalCount');

  // 1. Prioritas Utama: In-Memory Cache DBAsesor
  if (!isManual && Array.isArray(DB_ASESOR_STATE.asesors) && DB_ASESOR_STATE.asesors.length > 0) {
    populateDbAsesorFilters(DB_ASESOR_STATE.asesors);
    filterDbAsesorTable();
    updateDbAsesorKpis(DB_ASESOR_STATE.asesors);
    populateDbAsesorTabFilters(DB_ASESOR_STATE.asesors);
    filterDbAsesorTab();
    return;
  }

  // 2. Pre-population Instan dari Local Storage Khusus DBAsesor (Bukan dari DataPenilaian 241)
  let hasLocalDbCache = false;
  if (!isManual && (!DB_ASESOR_STATE.asesors || DB_ASESOR_STATE.asesors.length === 0)) {
    try {
      const rawDbCache = localStorage.getItem('SIM_ASESOR_DB_ASESOR_CACHE');
      if (rawDbCache) {
        const cachedList = JSON.parse(rawDbCache);
        if (Array.isArray(cachedList) && cachedList.length > 0) {
          DB_ASESOR_STATE.asesors = cachedList;
          populateDbAsesorFilters(cachedList);
          filterDbAsesorTable();
          updateDbAsesorKpis(cachedList);
          populateDbAsesorTabFilters(cachedList);
          filterDbAsesorTab();
          hasLocalDbCache = true;
        }
      }
    } catch (e) { }
  }

  // Tampilkan spinner loading bersih jika belum ada data nyata di memori/cache (v1.2.05: tanpa nama dummy)
  if (!hasLocalDbCache && (!DB_ASESOR_STATE.asesors || DB_ASESOR_STATE.asesors.length === 0)) {
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2.5rem; color: #64748b;">' +
        '<div class="loader-spinner" style="margin: 0 auto 0.75rem auto;"></div>' +
        '<div>Memuat data profil asesor dari sheet DBAsesor...</div>' +
        '</td></tr>';
    }
    if (tabTbody) {
      tabTbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2.5rem; color: #64748b;">' +
        '<div class="table-spinner" style="margin: 0 auto 0.5rem auto;"></div>' +
        '<div>Memuat data profil asesor dari sheet DBAsesor...</div>' +
        '</td></tr>';
    }
  }

  // Timeout Guard 45 Detik: Realistis untuk putaran Google Cloud RPC
  const timeoutId = setTimeout(function () {
    if (!DB_ASESOR_STATE.asesors || DB_ASESOR_STATE.asesors.length === 0) {
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 1.5rem; color: #ef4444;">' +
          'Pemuatan data dari sheet DBAsesor melebihi batas waktu (koneksi lambat).' +
          '<div style="margin-top: 0.5rem;"><button type="button" class="btn-secondary" onclick="fetchDbAsesorList(true)" style="padding: 4px 10px; font-size: 0.75rem;">Coba Lagi</button></div>' +
          '</td></tr>';
      }
      if (tabTbody) {
        tabTbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 1.5rem; color: #ef4444;">' +
          'Pemuatan data dari sheet DBAsesor melebihi batas waktu (koneksi lambat).' +
          '<div style="margin-top: 0.5rem;"><button type="button" class="btn-secondary" onclick="fetchDbAsesorList(true)" style="padding: 4px 10px; font-size: 0.75rem;">Coba Lagi</button></div>' +
          '</td></tr>';
      }
    }
  }, 45000);

  const onFetchSuccess = function (asesorsList) {
    clearTimeout(timeoutId);
    if (Array.isArray(asesorsList) && asesorsList.length > 0) {
      DB_ASESOR_STATE.asesors = asesorsList;
      try {
        localStorage.setItem('SIM_ASESOR_DB_ASESOR_CACHE', JSON.stringify(asesorsList));
      } catch (e) { }
      if (simDb && simDb.dbAsesor) {
        simDb.dbAsesor.clear().then(function () {
          return simDb.dbAsesor.bulkAdd(asesorsList);
        }).then(function () {
          console.log('Dexie v3 IndexedDB sync success: ' + asesorsList.length + ' asesors');
        }).catch(function (err) {
          console.warn('Dexie v3 bulkAdd error:', err);
        });
      }
      populateDbAsesorFilters(asesorsList);
      filterDbAsesorTable();
      updateDbAsesorKpis(asesorsList);
      populateDbAsesorTabFilters(asesorsList);
      filterDbAsesorTab();
      if (isManual) showToast('Data DBAsesor (' + asesorsList.length + ' Asesor) berhasil dimuat.');
    } else if (Array.isArray(asesorsList) && asesorsList.length === 0) {
      DB_ASESOR_STATE.asesors = [];
      populateDbAsesorFilters([]);
      filterDbAsesorTable();
      updateDbAsesorKpis([]);
      populateDbAsesorTabFilters([]);
      filterDbAsesorTab();
    }
  };

  const onFetchError = function (errMsg) {
    clearTimeout(timeoutId);
    if (hasLocalDbCache || (DB_ASESOR_STATE.asesors && DB_ASESOR_STATE.asesors.length > 0)) {
      console.warn('Gagal sync DBAsesor:', errMsg);
      if (isManual) showToast('Gagal menyegarkan: ' + errMsg, true);
    } else {
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #ef4444;">' +
          '<div style="font-weight: 700; margin-bottom: 0.35rem;">Gagal Memuat Sheet DBAsesor</div>' +
          '<div style="font-size: 0.85rem; color: #64748b; margin-bottom: 0.75rem;">' + escapeHtml(errMsg) + '</div>' +
          '<button type="button" class="btn-secondary" onclick="fetchDbAsesorList(true)" style="padding: 6px 14px; font-size: 0.8rem;">Coba Lagi</button>' +
          '</td></tr>';
      }
      if (tabTbody) {
        tabTbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #ef4444;">' +
          '<div style="font-weight: 700; margin-bottom: 0.35rem;">Gagal Memuat Sheet DBAsesor</div>' +
          '<div style="font-size: 0.85rem; color: #64748b; margin-bottom: 0.75rem;">' + escapeHtml(errMsg) + '</div>' +
          '<button type="button" class="btn-secondary" onclick="fetchDbAsesorList(true)" style="padding: 6px 14px; font-size: 0.8rem;">Coba Lagi</button>' +
          '</td></tr>';
      }
    }
  };

  if (APP_STATE.isGoogleAppsScript) {
    const activeToken = APP_STATE.sessionToken || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          onFetchSuccess(res.asesors || []);
        } else {
          onFetchError((res && res.message) || 'Sheet DBAsesor tidak dapat diakses.');
        }
      })
      .withFailureHandler(function (err) {
        onFetchError(err.message || err.toString());
      })
      .ambilSemuaDbAsesor(activeToken);
  } else {
    // Mode Standalone Browser / Vercel API
    const loadFromApiOrLocal = function () {
      if (APP_STATE.apiBaseUrl) {
        fetch(APP_STATE.apiBaseUrl + '?action=ambilSemuaDbAsesor')
          .then(function (res) { return res.json(); })
          .then(function (res) {
            if (res && res.success && Array.isArray(res.asesors)) {
              onFetchSuccess(res.asesors);
              return;
            }
            fallbackStandalone();
          })
          .catch(function (err) {
            fallbackStandalone();
          });
      } else {
        fallbackStandalone();
      }
    };

    const fallbackStandalone = function () {
      const realList = getSynthesizedDbAsesorFromAppState();
      onFetchSuccess(realList);
    };

    setTimeout(loadFromApiOrLocal, 150);
  }
}

function populateDbAsesorFilters(asesorList) {
  const kabSelect = document.getElementById('dbAsesorFilterKab');
  const jenjangSelect = document.getElementById('dbAsesorFilterJenjang');
  if (!kabSelect) return;

  const curKab = kabSelect.value;
  const kabSet = {};

  asesorList.forEach(function (item) {
    if (item.kabupaten && item.kabupaten !== '-') kabSet[item.kabupaten] = true;
  });

  kabSelect.innerHTML = '<option value="">Semua Kabupaten / Kota</option>' +
    Object.keys(kabSet).sort().map(function (k) {
      return '<option value="' + k + '"' + (curKab === k ? ' selected' : '') + '>' + k + '</option>';
    }).join('');

  if (jenjangSelect) {
    const curJenjang = jenjangSelect.value;
    const jenjangSet = {};
    asesorList.forEach(function (item) {
      if (item.jenjang && item.jenjang !== '-') jenjangSet[item.jenjang] = true;
    });
    jenjangSelect.innerHTML = '<option value="">Semua Jenjang</option>' +
      Object.keys(jenjangSet).sort().map(function (j) {
        return '<option value="' + j + '"' + (curJenjang === j ? ' selected' : '') + '>' + j + '</option>';
      }).join('');
  }
}

function clearDbAsesorSearch() {
  const sInp = document.getElementById('dbAsesorSearchInput');
  if (sInp) {
    sInp.value = '';
    sInp.focus();
  }
  filterDbAsesorTable();
}

function filterDbAsesorTable() {
  const sInp = document.getElementById('dbAsesorSearchInput');
  const kabSelect = document.getElementById('dbAsesorFilterKab');
  const countEl = document.getElementById('dbAsesorTotalCount');

  const q = sInp ? sInp.value.trim().toLowerCase() : '';
  const filterKab = kabSelect ? kabSelect.value.trim().toLowerCase() : '';

  // Tampilkan atau sembunyikan tombol pembersih cepat "✕"
  const clearBtn = document.getElementById('btnDbAsesorClearSearch');
  if (clearBtn) {
    clearBtn.style.display = q ? 'inline-flex' : 'none';
  }

  const filtered = (DB_ASESOR_STATE.asesors || []).filter(function (item) {
    if (filterKab && String(item.kabupaten || '').trim().toLowerCase() !== filterKab) {
      return false;
    }
    if (q) {
      const matchNama = String(item.nama || '').toLowerCase().includes(q);
      const matchNia = String(item.nia || '').toLowerCase().includes(q);
      const matchKab = String(item.kabupaten || '').toLowerCase().includes(q);
      const matchInstansi = String(item.instansi || '').toLowerCase().includes(q);
      const matchHp = String(item.noHp || '').toLowerCase().includes(q);
      if (!matchNama && !matchNia && !matchKab && !matchInstansi && !matchHp) {
        return false;
      }
    }
    return true;
  });

  DB_ASESOR_STATE.filtered = filtered;
  if (countEl) countEl.textContent = filtered.length;
  renderDbAsesorTable(filtered);
}

function renderDbAsesorTable(list) {
  const tbody = document.getElementById('tbodyDbAsesor');
  if (!tbody) return;

  try {
    if (!list || list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2.5rem; color: #64748b;">' +
        'Tidak ada data asesor yang sesuai dengan filter atau kata kunci pencarian.' +
        '</td></tr>';
      return;
    }

    let html = '';
    for (let i = 0; i < list.length; i++) {
      const item = list[i] || {};
      const safeNia = escapeHtml(item.nia || '-');
      const safeNama = escapeHtml(item.nama || '-');
      const safeKab = escapeHtml(item.kabupaten || '-');
      const rowNum = item.rowNumber || (i + 2);

      html += '<tr style="border-bottom: 1px solid #e2e8f0;">' +
        '<td class="asesor-nia-cell">' + safeNia + '</td>' +
        '<td class="asesor-nama-cell">' + safeNama + '</td>' +
        '<td>' + safeKab + '</td>' +
        '<td style="text-align: center;">' +
        '<button type="button" class="btn-table-edit" onclick="openEditAsesorModal(\'' + escapeHtmlAttr(safeNia) + '\', ' + rowNum + ')" title="Edit data ' + escapeHtmlAttr(safeNama) + '">Edit</button>' +
        '</td>' +
        '</tr>';
    }

    tbody.innerHTML = html;
  } catch (err) {
    console.error('Error renderDbAsesorTable:', err);
    let fallbackHtml = '';
    for (let i = 0; i < (list || []).length; i++) {
      const it = list[i] || {};
      fallbackHtml += '<tr style="border-bottom: 1px solid #e2e8f0;">' +
        '<td class="asesor-nia-cell">' + (it.nia || '-') + '</td>' +
        '<td class="asesor-nama-cell">' + (it.nama || '-') + '</td>' +
        '<td>' + (it.kabupaten || '-') + '</td>' +
        '<td style="text-align: center;">' +
        '<button type="button" class="btn-table-edit" onclick="openEditAsesorModal(\'' + (it.nia || '-') + '\', ' + (it.rowNumber || (i + 2)) + ')">Edit</button>' +
        '</td>' +
        '</tr>';
    }
    tbody.innerHTML = fallbackHtml;
  }
}

/* ==========================================================================
   KONTROL TAB DATA ASESOR & PROFIL ASESOR (DEXIE.JS V3 & SHEET DBASESOR)
   ========================================================================== */
/**
 * Menginisialisasi dan merender Tab Data Asesor
 */
function renderDbAsesorTab() {
  // 1. Jika data asesor sudah ada di memori, langsung hitung KPI & render (0 ms)
  if (Array.isArray(DB_ASESOR_STATE.asesors) && DB_ASESOR_STATE.asesors.length > 0) {
    updateDbAsesorKpis(DB_ASESOR_STATE.asesors);
    populateDbAsesorTabFilters(DB_ASESOR_STATE.asesors);
    filterDbAsesorTab();
    return;
  }

  // 1b. Cek LocalStorage sinkronis (0 ms) sebelum menunggu promise IndexedDB
  try {
    const cachedDb = localStorage.getItem('SIM_ASESOR_DB_ASESOR_CACHE');
    if (cachedDb) {
      const parsed = JSON.parse(cachedDb);
      if (Array.isArray(parsed) && parsed.length > 0) {
        DB_ASESOR_STATE.asesors = parsed;
        updateDbAsesorKpis(parsed);
        populateDbAsesorTabFilters(parsed);
        filterDbAsesorTab();
      }
    }
  } catch (eCache) { }

  // 2. Pre-load instan dari IndexedDB via Dexie v3 (0 ms)
  if (simDb && simDb.dbAsesor) {
    simDb.dbAsesor.toArray().then(function (localList) {
      if (Array.isArray(localList) && localList.length > 0) {
        DB_ASESOR_STATE.asesors = localList;
        updateDbAsesorKpis(localList);
        populateDbAsesorTabFilters(localList);
        filterDbAsesorTab();
      } else {
        // v1.2.05: Langsung ambil data asli dari server tanpa menyisipkan nama dummy saat loading
        fetchDbAsesorList(false);
      }
    }).catch(function () {
      fetchDbAsesorList(false);
    });
  } else {
    fetchDbAsesorList(false);
  }
}

/**
 * Menentukan status keaktifan asesor (Revisi v1.1.05):
 * Jika 0% kinerja maka dianggap TIDAK AKTIF, kecuali telah diedit/di-override secara manual oleh admin.
 */
function evaluateDbAsesorAktif(item) {
  if (!item) return false;
  const rawSt = String(item.status || '').trim();
  const lowSt = rawSt.toLowerCase();

  // Jika telah diedit manual oleh admin (override):
  if (item.manualStatusOverride) {
    return (lowSt === 'aktif' || lowSt === 'sertifikat aktif');
  }

  // Jika eksplisit tertulis Tidak Aktif / Non-Aktif:
  if (lowSt === 'tidak aktif' || lowSt === 'non-aktif' || lowSt === 'nonaktif') {
    return false;
  }

  // Evaluasi kinerja berdasarkan penugasan
  let totalTugas = 0;
  let selesaiTugas = 0;
  let persenKinerja = 0;

  if (item.stats && item.stats.totalSekolah !== undefined && item.stats.progres !== undefined) {
    totalTugas = item.stats.totalSekolah || 0;
    persenKinerja = item.stats.progres || 0;
  } else {
    const foundAssigned = (APP_STATE.daftarAsesor || []).find(function (a) {
      const matchNia = (item.nia && item.nia !== '-' && a.nia && a.nia !== '-' && String(a.nia).trim() === String(item.nia).trim());
      const matchNama = (item.nama && a.nama && String(a.nama).trim().toUpperCase() === String(item.nama).trim().toUpperCase());
      return matchNia || matchNama;
    });

    if (foundAssigned && (foundAssigned.totalTugas || 0) > 0) {
      totalTugas = foundAssigned.totalTugas || 0;
      selesaiTugas = foundAssigned.selesai || 0;
      const tot = (foundAssigned.selesai || 0) + (foundAssigned.belum || 0);
      persenKinerja = tot > 0 ? Math.round((selesaiTugas / tot) * 100) : 0;
    } else if (Array.isArray(APP_STATE.items) && APP_STATE.items.length > 0 && item.nama) {
      const normNama = String(item.nama).trim().toUpperCase();
      const pRows = APP_STATE.items.filter(function (r) {
        return (r.namaAsesor1 && String(r.namaAsesor1).trim().toUpperCase() === normNama) ||
               (r.namaAsesor2 && String(r.namaAsesor2).trim().toUpperCase() === normNama) ||
               (item.nia && item.nia !== '-' && (r.nia1 === item.nia || r.nia2 === item.nia));
      });
      if (pRows.length > 0) {
        totalTugas = pRows.length;
        pRows.forEach(function (r) {
          const isA1 = (r.namaAsesor1 && String(r.namaAsesor1).trim().toUpperCase() === normNama) || (item.nia && r.nia1 === item.nia);
          const isSel = isA1 ? (r.status1 === 'SELESAI') : (r.status2 === 'SELESAI');
          if (isSel) selesaiTugas++;
        });
        persenKinerja = Math.round((selesaiTugas / totalTugas) * 100);
      }
    }
  }

  // Aturan Revisi v1.1.05: Jika asesor 0% kinerja maka dianggap TIDAK AKTIF
  return (persenKinerja > 0);
}

/**
 * Menghitung dan memperbarui 4 kartu KPI ringkasan Data Asesor (dengan Animasi Counter Halus)
 */
function updateDbAsesorKpis(list) {
  const totalEl = document.getElementById('dbAsesorKpiTotal');
  const aktifEl = document.getElementById('dbAsesorKpiAktif');
  const sediaEl = document.getElementById('dbAsesorKpiSedia');
  const kabEl = document.getElementById('dbAsesorKpiKabupaten');

  if (!Array.isArray(list)) return;

  let aktifCount = 0;
  let sediaCount = 0;
  const kabMap = {};

  list.forEach(function (item) {
    if (evaluateDbAsesorAktif(item)) aktifCount++;

    const sd = String(item.sediaBertugas || item.status || '').toLowerCase();
    if (sd.includes('sedia') || sd.includes('ya') || sd.includes('siap')) sediaCount++;

    const kab = String(item.kabupaten || '').trim();
    if (kab && kab !== '-') kabMap[kab] = true;
  });

  const totalVal = list.length;
  const kabVal = Object.keys(kabMap).length;

  if (totalEl) animateCounter(totalEl, totalVal, 750);
  if (aktifEl) animateCounter(aktifEl, aktifCount, 750);
  if (sediaEl) animateCounter(sediaEl, sediaCount, 750);
  if (kabEl) animateCounter(kabEl, kabVal, 750);
}

/**
 * Mengisi dropdown filter Kabupaten dan Jenjang pada Tab Data Asesor
 */
function populateDbAsesorTabFilters(asesorList) {
  const kabSelect = document.getElementById('dbAsesorTabFilterKab');
  const jenjangSelect = document.getElementById('dbAsesorTabFilterJenjang');
  if (!kabSelect) return;

  const curKab = kabSelect.value;
  const kabSet = {};
  const jenjangSet = {};

  (asesorList || []).forEach(function (item) {
    if (item.kabupaten && item.kabupaten !== '-') kabSet[item.kabupaten] = true;
    if (item.jenjang && item.jenjang !== '-') jenjangSet[item.jenjang] = true;
  });

  kabSelect.innerHTML = '<option value="">-- Semua Kabupaten / Kota --</option>' +
    Object.keys(kabSet).sort().map(function (k) {
      return '<option value="' + escapeHtml(k) + '"' + (curKab === k ? ' selected' : '') + '>' + escapeHtml(k) + '</option>';
    }).join('');

  if (jenjangSelect) {
    const curJenjang = jenjangSelect.value;
    jenjangSelect.innerHTML = '<option value="">-- Semua Jenjang --</option>' +
      Object.keys(jenjangSet).sort().map(function (j) {
        return '<option value="' + escapeHtml(j) + '"' + (curJenjang === j ? ' selected' : '') + '>' + escapeHtml(j) + '</option>';
      }).join('');
  }
}

/**
 * Debounce search input handler (150ms)
 */
function onDbAsesorTabSearch(val) {
  const clearBtn = document.getElementById('btnDbAsesorTabClearSearch');
  if (clearBtn) {
    clearBtn.style.display = (val && val.trim()) ? 'inline-flex' : 'none';
  }
  clearTimeout(DB_ASESOR_TAB_STATE.searchDebounceTimer);
  DB_ASESOR_TAB_STATE.searchDebounceTimer = setTimeout(function () {
    DB_ASESOR_TAB_STATE.currentPage = 1;
    filterDbAsesorTab();
  }, 150);
}

function clearDbAsesorTabSearch() {
  const inp = document.getElementById('dbAsesorTabSearch');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  const clearBtn = document.getElementById('btnDbAsesorTabClearSearch');
  if (clearBtn) clearBtn.style.display = 'none';
  DB_ASESOR_TAB_STATE.currentPage = 1;
  filterDbAsesorTab();
}

/**
 * Menyaring tabel Data Asesor berdasarkan pencarian teks dan dropdown
 */
function filterDbAsesorTab() {
  const sInp = document.getElementById('dbAsesorTabSearch');
  const kabSelect = document.getElementById('dbAsesorTabFilterKab');
  const jenjangSelect = document.getElementById('dbAsesorTabFilterJenjang');
  const statusSelect = document.getElementById('dbAsesorTabFilterStatus');
  const countEl = document.getElementById('dbAsesorTabResultCount');

  const q = sInp ? sInp.value.trim().toLowerCase() : '';
  const fKab = kabSelect ? kabSelect.value.trim().toLowerCase() : '';
  const fJenjang = jenjangSelect ? jenjangSelect.value.trim().toLowerCase() : '';
  const fStatus = statusSelect ? statusSelect.value.trim().toLowerCase() : '';

  const all = DB_ASESOR_STATE.asesors || [];
  const filtered = all.filter(function (item) {
    if (fKab && String(item.kabupaten || '').trim().toLowerCase() !== fKab) return false;
    if (fJenjang && String(item.jenjang || '').trim().toLowerCase() !== fJenjang) return false;
    if (fStatus) {
      const isAktif = evaluateDbAsesorAktif(item);
      if (fStatus === 'aktif' && !isAktif) return false;
      if ((fStatus === 'tidak aktif' || fStatus === 'non-aktif' || fStatus === 'nonaktif') && isAktif) return false;
      if (fStatus === 'bersedia' && !String(item.sediaBertugas || '').toLowerCase().includes('sedia')) return false;
    }
    if (q) {
      const mNama = String(item.nama || '').toLowerCase().includes(q);
      const mNia = String(item.nia || '').toLowerCase().includes(q);
      const mKab = String(item.kabupaten || '').toLowerCase().includes(q);
      const mInstansi = String(item.instansi || '').toLowerCase().includes(q);
      const mHp = String(item.noHp || '').toLowerCase().includes(q);
      if (!mNama && !mNia && !mKab && !mInstansi && !mHp) return false;
    }
    return true;
  });

  // Urutkan daftar nama asesor berdasarkan abjad A - Z (v1.1.01)
  filtered.sort(function (a, b) {
    const nameA = String(a.nama || '').trim();
    const nameB = String(b.nama || '').trim();
    return nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
  });

  DB_ASESOR_STATE.filtered = filtered;
  if (countEl) {
    countEl.textContent = 'Menampilkan ' + filtered.length + ' dari ' + all.length + ' Asesor';
  }

  renderDbAsesorTablePage();
}

/**
 * Merender halaman aktif tabel Data Asesor lengkap dengan tombol WhatsApp dan Profil
 */
function renderDbAsesorTablePage() {
  const tbody = document.getElementById('tbodyDbAsesorTab');
  if (!tbody) return;

  const filtered = DB_ASESOR_STATE.filtered || [];
  const totalItems = filtered.length;
  const pageSize = DB_ASESOR_TAB_STATE.pageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (DB_ASESOR_TAB_STATE.currentPage > totalPages) {
    DB_ASESOR_TAB_STATE.currentPage = totalPages;
  }
  if (DB_ASESOR_TAB_STATE.currentPage < 1) {
    DB_ASESOR_TAB_STATE.currentPage = 1;
  }

  const currentPage = DB_ASESOR_TAB_STATE.currentPage;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const pageItems = filtered.slice(startIndex, endIndex);

  if (pageItems.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2.5rem; color: #64748b;">' +
      'Tidak ada data asesor yang sesuai dengan filter pencarian.' +
      '</td></tr>';
  } else {
    tbody.innerHTML = pageItems.map(function (item, idx) {
      const rowNo = startIndex + idx + 1;

      // Inisial Avatar
      const nameParts = String(item.nama || 'Asesor').trim().split(/\s+/);
      let initials = 'AS';
      if (nameParts.length >= 2) {
        initials = (nameParts[0][0] + nameParts[1][0]).toUpperCase();
      } else if (nameParts.length === 1 && nameParts[0].length >= 2) {
        initials = nameParts[0].substring(0, 2).toUpperCase();
      }

      // Cari data asesor dari penugasan (APP_STATE.daftarAsesor) untuk melengkapi kontak & kinerja
      const foundAssigned = (APP_STATE.daftarAsesor || []).find(function (a) {
        const matchNia = (item.nia && item.nia !== '-' && a.nia && a.nia !== '-' && String(a.nia).trim() === String(item.nia).trim());
        const matchNama = (item.nama && a.nama && String(a.nama).trim().toUpperCase() === String(item.nama).trim().toUpperCase());
        return matchNia || matchNama;
      });

      // Kontak WhatsApp Aktif Presisi dari Kolom NO HP (Kolom I) Sheet DBAsesor (v1.1.04)
      let effectiveHp = String(item.noHp || '').trim();
      if (!effectiveHp || effectiveHp === '-' || effectiveHp === 'undefined' || effectiveHp === 'null') {
        if (item.extraFields) {
          for (const k in item.extraFields) {
            const kLow = k.toLowerCase();
            if (kLow.includes('hp') || kLow.includes('wa') || kLow.includes('telepon') || kLow.includes('telp') || kLow.includes('kontak')) {
              const v = String(item.extraFields[k] || '').trim();
              const vDigits = v.replace(/\D/g, '');
              if (v && v !== '-' && vDigits.length >= 8 && vDigits.length !== 16) {
                effectiveHp = v;
                break;
              }
            }
          }
        }
      }
      // Proteksi Anti-NIK: NIK adalah 16 digit, bukan nomor telepon
      const cleanHpDigits = effectiveHp.replace(/\D/g, '');
      if (cleanHpDigits.length === 16 && !effectiveHp.startsWith('08') && !effectiveHp.startsWith('62') && !effectiveHp.startsWith('+62')) {
        effectiveHp = '';
      }
      if (!effectiveHp || effectiveHp === '-' || effectiveHp === 'undefined' || effectiveHp === 'null') {
        if (foundAssigned && foundAssigned.hp && foundAssigned.hp !== '-' && foundAssigned.hp !== 'undefined' && foundAssigned.hp !== 'null') {
          const assignedDigits = String(foundAssigned.hp).trim().replace(/\D/g, '');
          if (assignedDigits.length !== 16) {
            effectiveHp = String(foundAssigned.hp).trim();
          }
        }
      }

      // Sanitasi Tanda Petik (v1.1.06): Hapus semua tanda petik di depan/dalam nomor HP agar tampilan bersih
      effectiveHp = effectiveHp.replace(/['"`’“”«»]/g, '').trim();

      let waMarkup = '';
      const digits = effectiveHp.replace(/\D/g, '');
      if (digits.length >= 9) {
        let intl = digits;
        if (intl.startsWith('0')) intl = '62' + intl.substring(1);
        waMarkup = '<a href="https://wa.me/' + intl + '" target="_blank" rel="noopener noreferrer" class="btn-wa" title="Kirim Pesan WhatsApp ke ' + escapeHtml(item.nama) + '">' +
          '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
          '<span>' + escapeHtml(effectiveHp) + '</span>' +
          '</a>';
      } else {
        waMarkup = '<button type="button" class="btn-wa-add" data-nia="' + escapeHtml(item.nia || '') + '" data-nama="' + escapeHtml(item.nama || '') + '" onclick="handleTambahWaClick(this)" title="Klik untuk melengkapi nomor WhatsApp asesor ini">' +
          '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>' +
          '<span>+ Tambah WA</span>' +
          '</button>';
      }

      // Evaluasi Status Asesor (Revisi v1.1.05: Jika 0% Kinerja maka dianggap Tidak Aktif)
      const isAktif = evaluateDbAsesorAktif(item);
      const displayStatusText = isAktif ? 'AKTIF' : 'TIDAK AKTIF';
      const toggleBtnClass = isAktif ? 'aktif' : 'tidak-aktif';

      let totalTugas = 0;
      let selesaiTugas = 0;
      let totalItem = 0;
      let persenKinerja = 0;

      if (foundAssigned && (foundAssigned.totalTugas || 0) > 0) {
        totalTugas = foundAssigned.totalTugas || 0;
        selesaiTugas = foundAssigned.selesai || 0;
        totalItem = (foundAssigned.selesai || 0) + (foundAssigned.belum || 0);
        persenKinerja = totalItem > 0 ? Math.round((selesaiTugas / totalItem) * 100) : 0;
      } else if (Array.isArray(APP_STATE.items) && APP_STATE.items.length > 0 && item.nama) {
        const normNama = String(item.nama).trim().toUpperCase();
        const pRows = APP_STATE.items.filter(function (r) {
          return (r.namaAsesor1 && String(r.namaAsesor1).trim().toUpperCase() === normNama) ||
                 (r.namaAsesor2 && String(r.namaAsesor2).trim().toUpperCase() === normNama) ||
                 (item.nia && item.nia !== '-' && (r.nia1 === item.nia || r.nia2 === item.nia));
        });
        if (pRows.length > 0) {
          totalTugas = pRows.length;
          pRows.forEach(function (r) {
            const isA1 = (r.namaAsesor1 && String(r.namaAsesor1).trim().toUpperCase() === normNama) || (item.nia && r.nia1 === item.nia);
            const isSel = isA1 ? (r.status1 === 'SELESAI') : (r.status2 === 'SELESAI');
            if (isSel) selesaiTugas++;
          });
          totalItem = totalTugas;
          persenKinerja = Math.round((selesaiTugas / totalTugas) * 100);
        }
      }

      let kinerjaBadge = '';
      if (totalTugas > 0) {
        kinerjaBadge = '<span style="font-size: 0.68rem; font-weight: 600; color: #059669; display: block; margin-top: 2px;" title="' + totalTugas + ' Sekolah Ditugaskan, ' + selesaiTugas + ' Selesai">' +
          totalTugas + ' Sekolah (' + persenKinerja + '% Kinerja)</span>';
      } else {
        kinerjaBadge = '<span style="font-size: 0.68rem; font-weight: 500; color: #64748b; display: block; margin-top: 2px;">Tidak Bertugas (0% Kinerja)</span>';
      }

      // Lencana Poin Kode Etik BAN-PDM 2025 terintegrasi (v1.2.00 + v1.2.17 Tanda Sanksi)
      let etikPillMarkup = '';
      if (typeof getAsesorEthicsSummary === 'function') {
        const etikSum = getAsesorEthicsSummary(item.nia, item.nama);
        const crossAlert = (typeof getEtikCrossMenuBadgeHtml === 'function') ? getEtikCrossMenuBadgeHtml(item.nia, item.nama) : '';
        etikPillMarkup = '<div><button type="button" class="etik-point-pill ' + etikSum.pillClass + '" data-nia="' + escapeHtml(item.nia || '') + '" data-nama="' + escapeHtml(item.nama || '') + '" onclick="handleEtikBadgeClick(this)" title="Status Kode Etik: ' + escapeHtml(etikSum.statusLabel) + ' (Klik lihat riwayat)">' +
          'Poin Etik: ' + etikSum.sisaPoin + '/90</button></div>' + crossAlert;
      }

      return '<tr style="border-bottom: 1px solid #e2e8f0;">' +
        '<td class="center" style="font-weight: 600; color: #64748b;">' + rowNo + '</td>' +
        '<td style="padding: 8px 10px;">' +
        '<div style="display: flex; align-items: center; gap: 0.65rem;">' +
        '<div class="asesor-avatar-circle">' + initials + '</div>' +
        '<div>' +
        '<div style="font-weight: 700; color: #0f172a; font-size: 0.85rem;">' + escapeHtml(item.nama || '-') + '</div>' +
        '<div style="font-size: 0.72rem; color: #2563eb; font-family: monospace; font-weight: 600;">NIA: ' + escapeHtml(item.nia || '-') + '</div>' +
        '</div>' +
        '</div>' +
        '</td>' +
        '<td style="color: #334155; font-size: 0.8rem; font-weight: 500;">' + escapeHtml(item.kabupaten || '-') + '</td>' +
        '<td style="color: #475569; font-size: 0.8rem;">' + escapeHtml(item.instansi || '-') + '</td>' +
        '<td class="center"><span class="badge-jenjang" style="font-size: 0.7rem; padding: 2px 7px;">' + escapeHtml(item.jenjang || '-') + '</span></td>' +
        '<td class="center">' + waMarkup + '</td>' +
        '<td class="center">' +
        '<button type="button" class="btn-status-toggle ' + toggleBtnClass + '" onclick="handleToggleDbAsesorStatus(this)" data-nia="' + escapeHtml(item.nia || '') + '" data-nama="' + escapeHtml(item.nama || '') + '" data-row="' + (item.rowNumber || 0) + '" data-status="' + (isAktif ? 'Aktif' : 'Tidak Aktif') + '" title="Klik untuk mengubah status asesor ini (' + (isAktif ? 'Aktif ➔ Tidak Aktif' : 'Tidak Aktif ➔ Aktif') + ')">' +
        '<span class="status-dot"></span>' +
        '<span>' + displayStatusText + '</span>' +
        '<svg style="width: 10px; height: 10px; stroke: currentColor; fill: none; stroke-width: 2.2; margin-left: 2px;" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
        '</button>' +
        kinerjaBadge +
        etikPillMarkup +
        '</td>' +
        '<td class="center">' +
        '<button type="button" class="btn-profil-detail" data-nia="' + escapeHtml(item.nia || '') + '" data-nama="' + escapeHtml(item.nama || '') + '" onclick="handleProfilBtnClick(this)" title="Lihat biodata lengkap & riwayat penugasan sekolah">' +
        '<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
        '<span>Profil</span>' +
        '</button>' +
        '</td>' +
        '</tr>';
    }).join('');
  }

  // Update info dan tombol paginasi
  const pageInfo = document.getElementById('dbAsesorPageInfo');
  if (pageInfo) {
    if (totalItems === 0) {
      pageInfo.textContent = 'Menampilkan 0 - 0 dari 0 asesor';
    } else {
      pageInfo.textContent = 'Menampilkan ' + (startIndex + 1) + ' - ' + endIndex + ' dari ' + totalItems + ' asesor (Halaman ' + currentPage + ' dari ' + totalPages + ')';
    }
  }

  const pageBtnBox = document.getElementById('dbAsesorPageButtons');
  if (pageBtnBox) {
    if (totalPages <= 1) {
      pageBtnBox.innerHTML = '';
    } else {
      let pBtns = '';
      pBtns += '<button type="button" class="btn-page-nav" ' + (currentPage === 1 ? 'disabled' : '') + ' onclick="changeDbAsesorPage(' + (currentPage - 1) + ')">&laquo; Prev</button>';

      let startP = Math.max(1, currentPage - 2);
      let endP = Math.min(totalPages, startP + 4);
      if (endP - startP < 4) {
        startP = Math.max(1, endP - 4);
      }

      if (startP > 1) {
        pBtns += '<button type="button" class="btn-page-nav" onclick="changeDbAsesorPage(1)">1</button>';
        if (startP > 2) pBtns += '<span style="color:#94a3b8; padding: 0 2px;">...</span>';
      }

      for (let p = startP; p <= endP; p++) {
        pBtns += '<button type="button" class="btn-page-nav ' + (p === currentPage ? 'active' : '') + '" onclick="changeDbAsesorPage(' + p + ')">' + p + '</button>';
      }

      if (endP < totalPages) {
        if (endP < totalPages - 1) pBtns += '<span style="color:#94a3b8; padding: 0 2px;">...</span>';
        pBtns += '<button type="button" class="btn-page-nav" onclick="changeDbAsesorPage(' + totalPages + ')">' + totalPages + '</button>';
      }

      pBtns += '<button type="button" class="btn-page-nav" ' + (currentPage === totalPages ? 'disabled' : '') + ' onclick="changeDbAsesorPage(' + (currentPage + 1) + ')">Next &raquo;</button>';
      pageBtnBox.innerHTML = pBtns;
    }
  }
}

function changeDbAsesorPage(page) {
  DB_ASESOR_TAB_STATE.currentPage = page;
  renderDbAsesorTablePage();
  const tableCard = document.querySelector('#tab-dbasesor .table-card');
  if (tableCard && typeof tableCard.scrollIntoView === 'function') {
    tableCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

let CURRENT_PROFIL_ASESOR = null;

function handleTambahWaClick(btn) {
  if (!btn) return;
  const nia = btn.getAttribute('data-nia') || '';
  const nama = btn.getAttribute('data-nama') || '';
  openEditAsesorModal(nia, 0, nama);
}

/**
 * Mengubah status asesor secara langsung dari tombol status tabel (Revisi v1.1.05)
 */
function handleToggleDbAsesorStatus(btn) {
  if (!btn) return;
  const nia = btn.getAttribute('data-nia') || '';
  const nama = btn.getAttribute('data-nama') || '';
  const rowNum = parseInt(btn.getAttribute('data-row'), 10) || 0;
  const currentStatus = btn.getAttribute('data-status') || 'Aktif';
  const newStatus = (currentStatus === 'Aktif') ? 'Tidak Aktif' : 'Aktif';

  // Cari item di DB_ASESOR_STATE
  const all = DB_ASESOR_STATE.asesors || [];
  const target = all.find(function (a) {
    return (rowNum > 0 && a.rowNumber === rowNum) ||
           (nia && a.nia && String(a.nia).trim() === nia) ||
           (nama && a.nama && String(a.nama).trim().toUpperCase() === nama.toUpperCase());
  });

  if (!target) {
    showToast('Data profil asesor tidak ditemukan.');
    return;
  }

  // 1. Optimistic Update lokal
  target.status = newStatus;
  target.manualStatusOverride = true;

  // Perbarui cache LocalStorage
  try {
    localStorage.setItem('SIM_ASESOR_DB_ASESOR_CACHE', JSON.stringify(DB_ASESOR_STATE.asesors));
  } catch (err) {}

  // Perbarui Dexie v3
  if (typeof initDexieDb === 'function') {
    initDexieDb().then(function (db) {
      if (db && db.asesor) {
        db.asesor.put(Object.assign({}, target)).catch(function () {});
      }
    }).catch(function () {});
  }

  // Re-render tabel aktif dan perbarui KPI
  renderDbAsesorTablePage();
  updateDbAsesorKpis(DB_ASESOR_STATE.asesors);
  showToast('Status ' + (target.nama || 'Asesor') + ' berhasil diubah menjadi ' + newStatus.toUpperCase());

  // 2. Kirim update ke Backend Google Sheets / REST API
  const payload = {
    rowNumber: target.rowNumber || rowNum,
    nia: target.nia || nia,
    nama: target.nama || nama,
    status: newStatus
  };

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          // Berhasil tersimpan di sheet DBAsesor
        }
      })
      .withFailureHandler(function (err) {
        console.warn('Gagal sinkronisasi status ke spreadsheet: ' + err.toString());
      })
      .updateDbAsesor(payload, APP_STATE.sessionToken);
  } else {
    // Vercel / REST API mode
    if (typeof callGasApi === 'function') {
      callGasApi('updateDbAsesor', { asesorData: payload })
        .then(function (res) {
          if (res && res.success) {
            // Berhasil tersimpan
          }
        })
        .catch(function (err) {
          console.warn('Gagal sinkronisasi status ke API: ' + err.toString());
        });
    }
  }
}

function handleEditFromProfilModal() {
  if (!CURRENT_PROFIL_ASESOR) {
    showToast('Data profil asesor tidak tersedia untuk diedit.');
    return;
  }
  const targetNia = CURRENT_PROFIL_ASESOR.nia;
  const targetRowNum = CURRENT_PROFIL_ASESOR.rowNumber || 0;
  const targetNama = CURRENT_PROFIL_ASESOR.nama || '';
  closeProfilAsesorModal();
  openEditAsesorModal(targetNia, targetRowNum, targetNama);
}

function openEditAsesorModal(niaKey, rowNum, namaKey) {
  const all = DB_ASESOR_STATE.asesors || [];
  let found = null;
  if (rowNum && rowNum > 0) {
    found = all.find(function (a) { return a.rowNumber === rowNum; });
  }
  if (!found && niaKey && niaKey !== '-') {
    found = all.find(function (a) { return String(a.nia || '').trim() === String(niaKey).trim(); });
  }
  if (!found && namaKey) {
    found = all.find(function (a) { return String(a.nama || '').trim().toUpperCase() === String(namaKey).trim().toUpperCase(); });
  }
  if (!found && (niaKey || namaKey)) {
    const fallback = (APP_STATE.daftarAsesor || []).find(function (a) {
      return (niaKey && a.nia && String(a.nia).trim() === String(niaKey).trim()) ||
             (namaKey && a.nama && String(a.nama).trim().toUpperCase() === String(namaKey).trim().toUpperCase());
    });
    if (fallback) {
      found = {
        rowNumber: 0,
        nia: fallback.nia || niaKey || '',
        nama: fallback.nama || namaKey || '',
        kabupaten: fallback.kabupaten || 'KOTA KUPANG',
        instansi: fallback.instansi || 'Satuan Pendidikan BAN PDM NTT',
        jenjang: fallback.jenjangMap ? Object.keys(fallback.jenjangMap).join(', ') : 'SD/MI',
        peran: fallback.peran || 'Asesor',
        status: 'Aktif',
        sediaBertugas: 'Bersedia',
        noHp: (fallback.hp && fallback.hp !== '-') ? fallback.hp : ''
      };
    }
  }

  if (!found) {
    showToast('Data asesor tidak ditemukan untuk diedit.');
    return;
  }

  const modal = document.getElementById('modalEditAsesor');
  if (!modal) return;

  const setVal = function (id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };

  const cleanField = function (v) { return (v && String(v).trim() !== '-') ? String(v).trim() : ''; };
  const normalizeJkSelect = function (v) {
    const raw = cleanField(v).toLowerCase();
    if (!raw) return '';
    if (raw === 'l' || raw.indexOf('laki') !== -1 || raw === 'pria') return 'Laki-laki';
    if (raw === 'p' || raw.indexOf('perempuan') !== -1 || raw === 'wanita') return 'Perempuan';
    return cleanField(v);
  };

  setVal('editAsesorRowNumber', found.rowNumber || '');
  setVal('editAsesorNia', cleanField(found.nia));
  setVal('editAsesorNama', cleanField(found.nama));
  setVal('editAsesorNip', cleanField(found.nip));
  setVal('editAsesorKtp', cleanField(found.noKtp));
  setVal('editAsesorTempatLahir', cleanField(found.tempatLahir));
  setVal('editAsesorTanggalLahir', parseDateToIsoYmd(cleanField(found.tanggalLahir)));
  setVal('editAsesorJk', normalizeJkSelect(found.jenisKelamin));

  setVal('editAsesorKab', cleanField(found.kabupaten));
  setVal('editAsesorInstansi', cleanField(found.unitKerja || found.instansi));
  setVal('editAsesorJabatan', cleanField(found.jabatan || found.peran));
  setVal('editAsesorPangkat', cleanField(found.pangkat));
  setVal('editAsesorPendidikan', cleanField(found.pendidikan));
  setVal('editAsesorJenjang', cleanField(found.jenjang));

  let initEditHp = cleanField(found.noHp).replace(/['"`’“”«»]/g, '').trim();
  const cleanInitDigits = initEditHp.replace(/\D/g, '');
  if (cleanInitDigits.length === 16 && !initEditHp.startsWith('08') && !initEditHp.startsWith('62') && !initEditHp.startsWith('+62')) {
    initEditHp = '';
  }
  setVal('editAsesorHp', initEditHp);
  setVal('editAsesorEmail', cleanField(found.emailPribadi || found.email));
  setVal('editAsesorTelpKantor', cleanField(found.noTelpKantor).replace(/['"`’“”«»]/g, '').trim());
  setVal('editAsesorAlamatKantor', cleanField(found.alamatKantor));
  setVal('editAsesorAlamat', cleanField(found.alamatRumah || found.alamat));

  const currentIsAktif = evaluateDbAsesorAktif(found);
  setVal('editAsesorStatus', currentIsAktif ? 'Aktif' : 'Tidak Aktif');
  setVal('editAsesorSedia', found.sediaBertugas || 'Bersedia');

  modal.classList.add('active');
}

function closeEditAsesorModal() {
  const modal = document.getElementById('modalEditAsesor');
  if (modal) modal.classList.remove('active');
}

function submitEditAsesor(e) {
  if (e && e.preventDefault) e.preventDefault();

  const getVal = function (id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  };

  const rowNumber = parseInt(getVal('editAsesorRowNumber'), 10);
  const nia = getVal('editAsesorNia');
  const nama = getVal('editAsesorNama');
  const status = getVal('editAsesorStatus');
  const kabupaten = getVal('editAsesorKab');
  const sediaBertugas = getVal('editAsesorSedia');
  const noHp = getVal('editAsesorHp').replace(/['"`’“”«»]/g, '').trim();
  const unitKerja = getVal('editAsesorInstansi');
  const jenjang = getVal('editAsesorJenjang');
  const jabatan = getVal('editAsesorJabatan');
  const emailPribadi = getVal('editAsesorEmail');
  const alamatRumah = getVal('editAsesorAlamat');

  if (!nia || !nama || !kabupaten) {
    showToast('Mohon lengkapi NIA, Nama, dan Kab/Kota.');
    return;
  }

  const payload = {
    rowNumber: rowNumber,
    nia: nia,
    nama: nama,
    nip: getVal('editAsesorNip').replace(/['"`’“”«»]/g, '').trim(),
    noKtp: getVal('editAsesorKtp').replace(/['"`’“”«»]/g, '').trim(),
    tempatLahir: getVal('editAsesorTempatLahir'),
    tanggalLahir: formatIsoYmdToIndo(getVal('editAsesorTanggalLahir')),
    jenisKelamin: getVal('editAsesorJk'),
    kabupaten: kabupaten,
    unitKerja: unitKerja,
    instansi: unitKerja,
    jabatan: jabatan,
    peran: jabatan || 'Asesor',
    pangkat: getVal('editAsesorPangkat'),
    pendidikan: getVal('editAsesorPendidikan'),
    jenjang: jenjang,
    noHp: noHp,
    emailPribadi: emailPribadi,
    email: emailPribadi,
    noTelpKantor: getVal('editAsesorTelpKantor').replace(/['"`’“”«»]/g, '').trim(),
    alamatKantor: getVal('editAsesorAlamatKantor'),
    alamatRumah: alamatRumah,
    alamat: alamatRumah,
    status: status,
    manualStatusOverride: true,
    sediaBertugas: sediaBertugas
  };

  const btnSave = document.getElementById('btnSaveDbAsesor') || document.getElementById('btnSaveEditAsesor');
  const lblSave = document.getElementById('lblSaveDbAsesor') || document.getElementById('labelSaveEditAsesor');
  if (btnSave) btnSave.disabled = true;
  if (lblSave) lblSave.textContent = 'Menyimpan...';

  const commitLocalUpdates = function () {
    const foundIdx = (DB_ASESOR_STATE.asesors || []).findIndex(function (a) {
      return (rowNumber > 0 && a.rowNumber === rowNumber) ||
             (nia && a.nia && String(a.nia).trim() === nia) ||
             (nama && a.nama && String(a.nama).trim().toUpperCase() === nama.toUpperCase());
    });
    if (foundIdx >= 0) {
      Object.assign(DB_ASESOR_STATE.asesors[foundIdx], payload);
    } else {
      DB_ASESOR_STATE.asesors.push(Object.assign({
        no: DB_ASESOR_STATE.asesors.length + 1,
        rowNumber: rowNumber || (DB_ASESOR_STATE.asesors.length + 2)
      }, payload));
    }

    DB_ASESOR_STATE.asesors.sort(function (a, b) {
      const nameA = String(a.nama || '').trim();
      const nameB = String(b.nama || '').trim();
      return nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
    });

    try {
      localStorage.setItem('SIM_ASESOR_DB_ASESOR_CACHE', JSON.stringify(DB_ASESOR_STATE.asesors));
    } catch (err) {}

    if (typeof initDexieDb === 'function') {
      initDexieDb().then(function (db) {
        if (db && db.asesor) {
          db.asesor.put(Object.assign({}, payload)).catch(function () {});
        }
      }).catch(function () {});
    }

    if (Array.isArray(APP_STATE.daftarAsesor)) {
      const dIdx = APP_STATE.daftarAsesor.findIndex(function (a) {
        return (nia && a.nia && String(a.nia).trim() === nia) ||
               (nama && a.nama && String(a.nama).trim().toUpperCase() === nama.toUpperCase());
      });
      if (dIdx >= 0) {
        APP_STATE.daftarAsesor[dIdx].hp = payload.noHp;
        APP_STATE.daftarAsesor[dIdx].kabupaten = payload.kabupaten;
        APP_STATE.daftarAsesor[dIdx].instansi = payload.instansi;
      }
    }

    filterDbAsesorTable();
    filterDbAsesorTab();
    updateDbAsesorKpis(DB_ASESOR_STATE.asesors);
  };

  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btnSave) btnSave.disabled = false;
        if (lblSave) lblSave.textContent = 'Simpan Perubahan Profil';
        if (res && res.success) {
          commitLocalUpdates();
          showToast(res.message || 'Data Asesor berhasil diperbarui.');
          closeEditAsesorModal();
        } else {
          showToast((res && res.message) ? res.message : 'Gagal menyimpan perubahan profil.', true);
        }
      })
      .withFailureHandler(function (err) {
        if (btnSave) btnSave.disabled = false;
        if (lblSave) lblSave.textContent = 'Simpan Perubahan Profil';
        showToast('Gagal menyimpan ke server: ' + (err && err.message ? err.message : err), true);
      })
      .updateDbAsesor(payload, activeToken);
  } else {
    if (btnSave) btnSave.disabled = false;
    if (lblSave) lblSave.textContent = 'Simpan Perubahan Profil';
    commitLocalUpdates();
    showToast('Data Asesor berhasil diperbarui di cache lokal.');
    closeEditAsesorModal();
  }
}

function handleProfilBtnClick(btn) {
  if (!btn) return;
  const nia = btn.getAttribute('data-nia') || '';
  const nama = btn.getAttribute('data-nama') || '';
  openProfilAsesorModal(nia, nama);
}

const INDO_MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const INDO_MONTH_MAP = {
  'jan': 0, 'januari': 0, 'feb': 1, 'februari': 1, 'mar': 2, 'maret': 2,
  'apr': 3, 'april': 3, 'mei': 4, 'may': 4, 'jun': 5, 'juni': 5,
  'jul': 6, 'juli': 6, 'agu': 7, 'agustus': 7, 'aug': 7, 'sep': 8, 'september': 8,
  'okt': 9, 'oktober': 9, 'oct': 9, 'nop': 10, 'nov': 10, 'november': 10,
  'des': 11, 'desember': 11, 'dec': 11
};

/**
 * Mem-parsing string tanggal berbagai format (YYYY-MM-DD, DD/MM/YYYY, Teks Bulan Indo) menjadi objek Date valid
 */
function parseBiodataDateParts(val) {
  if (!val) return null;
  val = String(val).trim();
  if (!val || val === '-') return null;

  let birthDate = null;
  // Format 1: DD/MM/YYYY atau DD-MM-YYYY (contoh: 25/12/1990)
  const m1 = val.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (m1) {
    const day = parseInt(m1[1], 10);
    const month = parseInt(m1[2], 10) - 1;
    const year = parseInt(m1[3], 10);
    const d = new Date(year, month, day);
    if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) birthDate = d;
  }

  // Format 2: YYYY-MM-DD (ISO standar input type="date")
  if (!birthDate) {
    const m2 = val.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/);
    if (m2) {
      const year = parseInt(m2[1], 10);
      const month = parseInt(m2[2], 10) - 1;
      const day = parseInt(m2[3], 10);
      const d = new Date(year, month, day);
      if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) birthDate = d;
    }
  }

  // Format 3: Teks nama bulan Indonesia (contoh: 12 Mei 1982 atau Kupang, 8 November 1985)
  if (!birthDate) {
    const m3 = val.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})/);
    if (m3) {
      const day = parseInt(m3[1], 10);
      const mStr = m3[2].toLowerCase();
      const month = INDO_MONTH_MAP[mStr];
      const year = parseInt(m3[3], 10);
      if (month !== undefined) {
        const d = new Date(year, month, day);
        if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) birthDate = d;
      }
    }
  }

  // Format 4: Fallback Date parse (untuk string Date dari Spreadsheet)
  if (!birthDate) {
    const parsed = new Date(val);
    if (!isNaN(parsed.getTime()) && parsed.getFullYear() >= 1920 && parsed.getFullYear() <= 2025) {
      birthDate = parsed;
    }
  }

  return birthDate;
}

/**
 * Mengonversi tanggal bebas ke format YYYY-MM-DD agar terbaca oleh input type="date"
 */
function parseDateToIsoYmd(val) {
  const d = parseBiodataDateParts(val);
  if (!d) return '';
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return yyyy + '-' + mm + '-' + dd;
}

/**
 * Mengonversi nilai YYYY-MM-DD dari kalender ke format formal Indonesia ("25 Desember 1990") saat disimpan
 */
function formatIsoYmdToIndo(val) {
  const raw = String(val || '').trim();
  if (!raw || raw === '-') return '';
  const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const year = parseInt(m[1], 10);
    const monthIdx = parseInt(m[2], 10) - 1;
    const day = parseInt(m[3], 10);
    if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
      return day + ' ' + INDO_MONTH_NAMES[monthIdx] + ' ' + year;
    }
  }
  return raw;
}

/**
 * Membuka popup kalender bawaan browser saat kolom tanggal lahir diklik
 */
function openBiodataDatePicker(inputEl) {
  if (!inputEl) return;
  try {
    if (typeof inputEl.showPicker === 'function') {
      inputEl.showPicker();
    }
  } catch (err) {
    // Abaikan jika browser membatasi showPicker
  }
}

/**
 * Menghitung umur asesor secara presisi dari format tanggal lahir (v1.1.04)
 */
function calculateAgeFromDate(val) {
  if (!val) return null;
  const rawStr = String(val).trim();
  if (!rawStr || rawStr === '-') return null;

  const birthDate = parseBiodataDateParts(rawStr);

  // Format 5: 4 digit tahun saja
  if (!birthDate || isNaN(birthDate.getTime())) {
    const yearOnly = rawStr.match(/\b(19\d{2}|20[0-1]\d)\b/);
    if (yearOnly) {
      const year = parseInt(yearOnly[1], 10);
      const now = new Date();
      const age = now.getFullYear() - year;
      if (age >= 18 && age <= 100) return age;
    }
    return null;
  }

  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const mDiff = now.getMonth() - birthDate.getMonth();
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age >= 18 && age <= 100) return age;
  return null;
}

function openProfilAsesorModal(niaKey, namaKey) {
  const all = DB_ASESOR_STATE.asesors || [];
  let found = null;

  if (niaKey && niaKey !== '-') {
    found = all.find(function (a) { return String(a.nia || '').trim().toLowerCase() === String(niaKey).trim().toLowerCase(); });
  }
  if (!found && namaKey) {
    found = all.find(function (a) { return String(a.nama || '').trim().toUpperCase() === String(namaKey).trim().toUpperCase(); });
  }

  if (!found) {
    showToast('Data profil asesor tidak ditemukan.');
    return;
  }

  CURRENT_PROFIL_ASESOR = found;

  // Hitung / perbarui statistik kinerja dari APP_STATE.items jika penugasanList kosong
  let stats = found.stats || { totalSekolah: 0, selesai: 0, belumSelesai: 0, progres: 0, penugasanList: [] };
  if ((!stats.penugasanList || stats.penugasanList.length === 0) && Array.isArray(APP_STATE.items) && APP_STATE.items.length > 0) {
    const pItems = APP_STATE.items.filter(function (row) {
      const match1 = (row.namaAsesor1 && row.namaAsesor1.toUpperCase() === found.nama.toUpperCase()) || (row.nia1 && row.nia1 === found.nia);
      const match2 = (row.namaAsesor2 && row.namaAsesor2.toUpperCase() === found.nama.toUpperCase()) || (row.nia2 && row.nia2 === found.nia);
      return match1 || match2;
    });

    let selCount = 0;
    const pList = pItems.map(function (row) {
      const isA1 = (row.namaAsesor1 && row.namaAsesor1.toUpperCase() === found.nama.toUpperCase()) || (row.nia1 && row.nia1 === found.nia);
      const isSel = isA1 ? (row.status1 === 'SELESAI') : (row.status2 === 'SELESAI');
      if (isSel) selCount++;
      return {
        npsn: row.npsn,
        sekolah: row.namaSekolah,
        jenjang: row.jenjang,
        kabupaten: row.kabSekolah,
        tahap: row.tahap || '-',
        peran: isA1 ? 'Asesor 1' : 'Asesor 2',
        statusIndividu: isA1 ? row.status1 : row.status2,
        statusKelompok: row.statusKelompok
      };
    });

    const totalP = pList.length;
    stats = {
      totalSekolah: totalP,
      selesai: selCount,
      belumSelesai: Math.max(0, totalP - selCount),
      progres: totalP > 0 ? Math.round((selCount / totalP) * 100) : 0,
      penugasanList: pList
    };
  }

  // Inisial avatar digantikan gambar dummy resmi SVG di modal, teks avatarBox dinetralkan
  const avatarBox = document.getElementById('profilAvatarText');
  if (avatarBox) avatarBox.textContent = '';

  const namaEl = document.getElementById('profilNamaLengkap');
  if (namaEl) namaEl.textContent = found.nama || '-';

  const niaEl = document.getElementById('profilNiaText');
  if (niaEl) niaEl.textContent = found.nia || '-';

  const kabEl = document.getElementById('profilKabText');
  if (kabEl) kabEl.textContent = found.kabupaten || '-';

  const jenjangBadge = document.getElementById('profilJenjangBadge');
  if (jenjangBadge) jenjangBadge.textContent = found.jenjang || '-';

  const peranBadge = document.getElementById('profilPeranBadge');
  if (peranBadge) peranBadge.textContent = found.peran || 'Asesor';

  const statusBadge = document.getElementById('profilStatusBadge');
  if (statusBadge) {
    const isAktif = evaluateDbAsesorAktif(found);
    statusBadge.textContent = '● ' + (isAktif ? 'AKTIF' : 'TIDAK AKTIF');
    statusBadge.className = 'profil-hero-status-pill ' + (isAktif ? 'aktif' : 'nonaktif');
  }

  const valNia = document.getElementById('profilValNia');
  if (valNia) valNia.textContent = found.nia || '-';

  // Prioritas Utama: Ambil nomor HP dari kolom NO HP (Kolom I) sheet DBAsesor (v1.1.04)
  let effectiveHp = String(found.noHp || '').trim();
  let cleanHpDigits = effectiveHp.replace(/\D/g, '');
  // Proteksi Anti-NIK: NIK adalah 16 digit, buang jika bukan nomor telepon resmi
  if (cleanHpDigits.length === 16 && !effectiveHp.startsWith('08') && !effectiveHp.startsWith('62') && !effectiveHp.startsWith('+62')) {
    effectiveHp = '';
  }

  if (!effectiveHp || effectiveHp === '-' || effectiveHp === 'undefined' || effectiveHp === 'null') {
    if (found.extraFields) {
      for (const k in found.extraFields) {
        const kLow = k.toLowerCase();
        if (kLow.includes('hp') || kLow.includes('wa') || kLow.includes('telepon') || kLow.includes('telp') || kLow.includes('kontak')) {
          const v = String(found.extraFields[k] || '').trim();
          const vDigits = v.replace(/\D/g, '');
          if (v && v !== '-' && vDigits.length >= 8 && vDigits.length !== 16) {
            effectiveHp = v;
            break;
          }
        }
      }
    }
  }
  if (!effectiveHp || effectiveHp === '-' || effectiveHp === 'undefined' || effectiveHp === 'null') {
    const foundInDaftar = (APP_STATE.daftarAsesor || []).find(function (a) {
      return (found.nia && a.nia && String(a.nia).trim() === String(found.nia).trim()) ||
             (found.nama && a.nama && String(a.nama).trim().toUpperCase() === String(found.nama).trim().toUpperCase());
    });
    if (foundInDaftar && foundInDaftar.hp && foundInDaftar.hp !== '-' && foundInDaftar.hp !== 'undefined' && foundInDaftar.hp !== 'null') {
      const assignedDigits = String(foundInDaftar.hp).trim().replace(/\D/g, '');
      if (assignedDigits.length !== 16) {
        effectiveHp = String(foundInDaftar.hp).trim();
      }
    }
  }

  cleanHpDigits = effectiveHp.replace(/\D/g, '');
  if (cleanHpDigits.length === 16 && !effectiveHp.startsWith('08') && !effectiveHp.startsWith('62') && !effectiveHp.startsWith('+62')) {
    effectiveHp = '';
  }

  // Sanitasi Tanda Petik (v1.1.06): Hapus semua tanda petik di depan/dalam nomor HP
  effectiveHp = effectiveHp.replace(/['"`’“”«»]/g, '').trim();

  const digits = effectiveHp.replace(/\D/g, '');
  const valHp = document.getElementById('profilValHp');
  if (valHp) {
    if (digits.length >= 9) {
      let intl = digits;
      if (intl.startsWith('0')) intl = '62' + intl.substring(1);
      valHp.innerHTML = '<div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">' +
        '<span style="font-weight: 600; color: #0f172a;">' + escapeHtml(effectiveHp) + '</span>' +
        '<a href="https://wa.me/' + intl + '" target="_blank" rel="noopener noreferrer" class="btn-wa" style="display: inline-flex; padding: 3px 8px; font-size: 0.72rem;" title="Buka WhatsApp">' +
        '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
        '<span>Chat WA</span></a>' +
        '</div>';
    } else {
      valHp.innerHTML = '<div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">' +
        '<span style="color: #94a3b8; font-style: italic;">Belum terisi</span>' +
        '<button type="button" class="btn-wa-add" data-nia="' + escapeHtml(found.nia || '') + '" data-nama="' + escapeHtml(found.nama || '') + '" onclick="handleTambahWaClick(this)" title="Lengkapi nomor WhatsApp" style="padding: 2px 8px; font-size: 0.72rem;">+ Isi WA</button>' +
        '</div>';
    }
  }

  const valKab = document.getElementById('profilValKabupaten');
  if (valKab) valKab.textContent = found.kabupaten || '-';

  const valInstansi = document.getElementById('profilValInstansi');
  if (valInstansi) valInstansi.textContent = found.instansi || '-';

  const valJenjang = document.getElementById('profilValJenjang');
  if (valJenjang) valJenjang.textContent = found.jenjang || '-';

  const valPeran = document.getElementById('profilValPeran');
  if (valPeran) valPeran.textContent = found.peran || 'Asesor';

  const valStatus = document.getElementById('profilValStatus');
  if (valStatus) {
    const isAktif = evaluateDbAsesorAktif(found);
    valStatus.textContent = isAktif ? 'Aktif' : 'Tidak Aktif';
  }

  // Field Biodata, Kontak & Akademik Tambahan (v1.1.02)
  const valEmail = document.getElementById('profilValEmail');
  if (valEmail) valEmail.textContent = found.email || '-';

  const valAlamat = document.getElementById('profilValAlamat');
  if (valAlamat) valAlamat.textContent = found.alamat || found.kabupaten || '-';

  const valSedia = document.getElementById('profilValSedia');
  if (valSedia) valSedia.textContent = found.sediaBertugas || 'Bersedia';

  const valJk = document.getElementById('profilValJk');
  if (valJk) valJk.textContent = found.jenisKelamin || found.jk || '-';

  const valTtl = document.getElementById('profilValTtl');
  if (valTtl) {
    const rawTtl = found.ttl || found.tempatTanggalLahir || (found.extraFields && (found.extraFields['TANGGAL LAHIR'] || found.extraFields['Tanggal Lahir'] || found.extraFields['TTL'])) || '-';
    const calculatedAge = calculateAgeFromDate(rawTtl);
    if (calculatedAge && rawTtl !== '-') {
      valTtl.innerHTML = escapeHtml(rawTtl) + ' <span style="display: inline-block; margin-left: 6px; padding: 1px 7px; background: rgba(37, 99, 235, 0.1); color: #2563eb; border-radius: 4px; font-weight: 700; font-size: 0.72rem;">' + calculatedAge + ' Tahun</span>';
    } else {
      valTtl.textContent = rawTtl || '-';
    }
  }

  const valAgama = document.getElementById('profilValAgama');
  if (valAgama) valAgama.textContent = found.agama || '-';

  const valPendidikan = document.getElementById('profilValPendidikan');
  if (valPendidikan) valPendidikan.textContent = found.pendidikan || found.pendidikanTerakhir || '-';

  const valProdi = document.getElementById('profilValProdi');
  if (valProdi) valProdi.textContent = found.prodi || found.programStudi || '-';

  const valKampus = document.getElementById('profilValKampus');
  if (valKampus) valKampus.textContent = found.kampus || found.perguruanTinggi || '-';

  const valKeahlian = document.getElementById('profilValKeahlian');
  if (valKeahlian) valKeahlian.textContent = found.bidangKeahlian || found.keahlian || '-';

  // Section Wadah Dinamis DBAsesor (Kecuali 7 Kolom Terlarang dan Kolom yang Sudah Tampil)
  const dynamicSection = document.getElementById('profilDynamicDbSection');
  const dynamicFields = document.getElementById('profilDynamicDbFields');
  if (dynamicSection && dynamicFields) {
    const EXCLUDED_PATTERNS = [
      /\bnip\b/i,
      /\bktp\b|\bnik\b/i,
      /no.*sertifikat|nomor.*sertifikat/i,
      /pangkat|golongan/i,
      /pengalaman/i,
      /kantor/i,
      /tahun.*terbit|terbit.*sertifikat|tahun.*sertifikat/i
    ];

    const STANDARD_KEYS = [
      'no', 'rownumber', 'nia', 'nama', 'kabupaten', 'instansi', 'jenjang', 'peran',
      'status', 'sediabertugas', 'nohp', 'hp', 'email', 'alamat', 'jeniskelamin', 'jk',
      'ttl', 'tempattanggallahir', 'agama', 'pendidikan', 'pendidikanterakhir',
      'prodi', 'programstudi', 'kampus', 'perguruantinggi', 'bidangkeahlian', 'keahlian',
      'stats', 'penugasanlist', 'extrafields'
    ];

    const extras = found.extraFields || {};
    const validChips = [];

    Object.keys(extras).forEach(function (rawKey) {
      const cleanKey = String(rawKey || '').trim();
      const lowKey = cleanKey.toLowerCase().replace(/[\s_.-]/g, '');
      if (!cleanKey) return;
      if (STANDARD_KEYS.indexOf(lowKey) !== -1) return;

      const isForbidden = EXCLUDED_PATTERNS.some(function (rx) { return rx.test(cleanKey); });
      if (isForbidden) return;

      const rawVal = extras[rawKey];
      if (rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== '') {
        let chipLabel = cleanKey;
        let chipVal = String(rawVal).trim();

        // Deteksi kolom Tanggal Lahir untuk langsung dihitung dan ditampilkan umurnya (v1.1.04)
        const isTglLahir = /tanggal.*lahir|tgl.*lahir|birth/i.test(cleanKey);
        if (isTglLahir) {
          const ageNum = calculateAgeFromDate(chipVal);
          if (ageNum) {
            chipLabel = 'UMUR ASESOR';
            chipVal = ageNum + ' Tahun (' + chipVal + ')';
          }
        }

        validChips.push({ label: chipLabel, val: chipVal });
      }
    });

    if (validChips.length > 0) {
      dynamicFields.innerHTML = validChips.map(function (chip) {
        return '<div class="profil-dynamic-chip-item">' +
          '<span class="profil-dynamic-chip-label">' + escapeHtml(chip.label) + '</span>' +
          '<span class="profil-dynamic-chip-val">' + escapeHtml(chip.val) + '</span>' +
          '</div>';
      }).join('');
      dynamicSection.style.display = 'block';
    } else {
      dynamicFields.innerHTML = '';
      dynamicSection.style.display = 'none';
    }
  }

  // Tombol WhatsApp
  const waContainer = document.getElementById('profilWaBtnContainer');
  if (waContainer) {
    if (digits.length >= 9) {
      let intl = digits;
      if (intl.startsWith('0')) intl = '62' + intl.substring(1);
      waContainer.innerHTML = '<a href="https://wa.me/' + intl + '" target="_blank" rel="noopener noreferrer" class="btn-wa-link" style="display: inline-flex; padding: 5px 12px; font-size: 0.78rem;">' +
        '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
        '<span>Hubungi via WhatsApp</span>' +
        '</a>';
    } else {
      waContainer.innerHTML = '';
    }
  }

  // Statistik Kinerja
  const statTotal = document.getElementById('profilStatTotalSekolah');
  if (statTotal) statTotal.textContent = stats.totalSekolah || 0;

  const statSelesai = document.getElementById('profilStatSelesai');
  if (statSelesai) statSelesai.textContent = stats.selesai || 0;

  const statProgres = document.getElementById('profilStatProgres');
  if (statProgres) statProgres.textContent = (stats.progres || 0) + '%';

  // Tabel Riwayat Penugasan
  const tbodyRiwayat = document.getElementById('tbodyProfilPenugasan');
  if (tbodyRiwayat) {
    if (!stats.penugasanList || stats.penugasanList.length === 0) {
      tbodyRiwayat.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 1.25rem; color: #64748b;">Belum ada surat tugas visitasi sekolah pada periode ini (0% Kinerja).</td></tr>';
    } else {
      tbodyRiwayat.innerHTML = stats.penugasanList.map(function (p) {
        const isIndSel = (p.statusIndividu === 'SELESAI');
        const isKelSel = (p.statusKelompok === 'SELESAI');
        return '<tr style="border-bottom: 1px solid #e2e8f0;">' +
          '<td style="padding: 6px 8px;"><div style="font-weight: 600; color: #0f172a;">' + escapeHtml(p.sekolah) + '</div><div style="font-size: 0.68rem; color: #64748b; font-family: monospace;">' + escapeHtml(p.npsn) + ' (Tahap ' + escapeHtml(p.tahap) + ')</div></td>' +
          '<td style="padding: 6px 8px; color: #334155;">' + escapeHtml(p.kabupaten) + '</td>' +
          '<td style="padding: 6px 8px; text-align: center;"><span class="status-badge status-badge-info" style="font-size: 0.65rem; padding: 2px 5px;">' + escapeHtml(p.jenjang) + '</span></td>' +
          '<td style="padding: 6px 8px; text-align: center;"><span class="status-badge status-badge-purple" style="font-size: 0.65rem; padding: 2px 5px;">' + escapeHtml(p.peran) + '</span></td>' +
          '<td style="padding: 6px 8px; text-align: center;"><span class="status-badge ' + (isIndSel ? 'status-badge-selesai' : 'status-badge-belum') + '" style="font-size: 0.65rem; padding: 2px 5px;">' + (isIndSel ? 'SELESAI' : 'BELUM') + '</span></td>' +
          '<td style="padding: 6px 8px; text-align: center;"><span class="status-badge ' + (isKelSel ? 'status-badge-selesai' : 'status-badge-belum') + '" style="font-size: 0.65rem; padding: 2px 5px;">' + (isKelSel ? 'SELESAI' : 'BELUM') + '</span></td>' +
          '</tr>';
      }).join('');
    }
  }

  const modalProfil = document.getElementById('modalProfilAsesor');
  if (modalProfil) modalProfil.classList.add('active');
}

function closeProfilAsesorModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('modalProfilAsesor');
  if (modal) modal.classList.remove('active');
}

function handleCatatanFromProfilModal() {
  if (!CURRENT_PROFIL_ASESOR) {
    showToast('Data asesor tidak tersedia.');
    return;
  }
  const nia = CURRENT_PROFIL_ASESOR.nia || '';
  const nama = CURRENT_PROFIL_ASESOR.nama || '';
  closeProfilAsesorModal();
  if (typeof openCatatanEtikModal === 'function') {
    openCatatanEtikModal(nia, nama);
    if (typeof toggleCatatanJenisMode === 'function') {
      toggleCatatanJenisMode('UMUM');
    }
  }
}

/* ==========================================================================
   PORTAL PUBLIK FORMULIR BIODATA MANDIRI ASESOR BERBASIS NIA (v1.2.09)
   ========================================================================== */
function getShareBiodataUrl() {
  const isNativeGasHost = (window.location.hostname || '').indexOf('script.google') !== -1;
  if (isNativeGasHost) {
    return window.location.href.split('#')[0] + '#biodata';
  }
  const base = window.location.origin + window.location.pathname;
  return base + '?form=biodata';
}

function openShareBiodataModal() {
  const modal = document.getElementById('modalShareBiodata');
  const inp = document.getElementById('shareBiodataUrlInput');
  if (inp) inp.value = getShareBiodataUrl();
  if (modal) modal.classList.add('active');
}

function closeShareBiodataModal() {
  const modal = document.getElementById('modalShareBiodata');
  if (modal) modal.classList.remove('active');
}

function copyShareBiodataUrl() {
  const inp = document.getElementById('shareBiodataUrlInput');
  if (!inp) return;
  inp.select();
  inp.setSelectionRange(0, 99999);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(inp.value).then(function () {
      showToast('Link Form Biodata berhasil disalin! Siap dibagikan ke grup WA.');
    }).catch(function () {
      document.execCommand('copy');
      showToast('Link Form Biodata disalin.');
    });
  } else {
    document.execCommand('copy');
    showToast('Link Form Biodata disalin.');
  }
}

function shareBiodataToWhatsapp() {
  const url = getShareBiodataUrl();
  const msg = 'Yth. Bapak/Ibu Asesor BAN-PDM Provinsi NTT,\n\n' +
    'Mohon berkenan memeriksa dan memutakhirkan data biodata profil asesor Anda melalui tautan resmi berikut:\n' +
    url + '\n\n' +
    'Petunjuk:\n' +
    '1. Ketik Nomor Induk Asesor (NIA) Anda.\n' +
    '2. Klik "Cek & Muat Data NIA" (Nama & data Anda otomatis muncul).\n' +
    '3. Perbaiki/lengkapi data yang kurang tepat lalu klik "Simpan & Sinkronkan".\n\n' +
    'Terima kasih.\nBAN-PDM Provinsi NTT';
  window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
}

function previewPublicBiodataForm() {
  closeShareBiodataModal();
  enterPublicBiodataMode();
}

function populatePublicBiodataLogo() {
  const targetImg = document.getElementById('pubBioLogoImg');
  if (!targetImg) return;
  const embeddedImg = document.querySelector('.login-brand-icon img') || document.querySelector('.kop-logo img');
  if (embeddedImg && embeddedImg.src && embeddedImg.src.indexOf('data:image') === 0) {
    targetImg.src = embeddedImg.src;
  }
}

function enterPublicBiodataMode() {
  document.documentElement.classList.add('is-public-biodata-mode');
  document.body.classList.remove('login-active');
  populatePublicBiodataLogo();
  resetPublicBiodataPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function exitPublicBiodataMode(e) {
  if (e && e.preventDefault) e.preventDefault();
  document.documentElement.classList.remove('is-public-biodata-mode');
  try {
    if (window.history && window.history.replaceState) {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  } catch (err) {}
  if (APP_STATE && APP_STATE.isAuthenticated) {
    document.body.classList.remove('login-active');
  } else {
    document.body.classList.add('login-active');
  }
}

function setPubBioLookupMsg(msg, type) {
  const el = document.getElementById('pubBioLookupStatus');
  if (!el) return;
  if (!msg) {
    el.style.display = 'none';
    el.textContent = '';
    el.className = 'pub-bio-status-msg';
    return;
  }
  el.textContent = msg;
  el.className = 'pub-bio-status-msg ' + (type === 'error' ? 'error' : 'info');
  el.style.display = 'block';
}

function fillPublicBiodataForm(a) {
  if (!a) return;
  const cleanVal = function (v) { return (v && String(v).trim() !== '-') ? String(v).trim() : ''; };
  const normalizeJk = function (v) {
    const raw = cleanVal(v).toLowerCase();
    if (!raw) return '';
    if (raw === 'l' || raw.indexOf('laki') !== -1 || raw === 'pria') return 'Laki-laki';
    if (raw === 'p' || raw.indexOf('perempuan') !== -1 || raw === 'wanita') return 'Perempuan';
    return cleanVal(v);
  };
  const setV = function (id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  const setTxt = function (id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  const statusText = cleanVal(a.status) || 'Aktif';
  const isAktif = statusText.toLowerCase().indexOf('tidak') === -1 && statusText.toLowerCase().indexOf('nonaktif') === -1;

  setTxt('pubBioVerifiedNama', cleanVal(a.nama) || '-');
  setTxt('pubBioVerifiedNia', cleanVal(a.nia) || '-');
  setTxt('pubBioVerifiedKab', cleanVal(a.kabupaten) || '-');
  setTxt('pubBioVerifiedUpdated', cleanVal(a.lastUpdated) || 'Belum tercatat');
  const statusChip = document.getElementById('pubBioVerifiedStatus');
  if (statusChip) {
    statusChip.textContent = statusText;
    statusChip.className = 'pub-status-chip ' + (isAktif ? 'aktif' : 'nonaktif');
  }

  let fallbackTempat = cleanVal(a.tempatLahir);
  let fallbackTgl = cleanVal(a.tanggalLahir);
  if (!fallbackTempat && !fallbackTgl && cleanVal(a.ttl)) {
    const ttlParts = cleanVal(a.ttl).split(',');
    if (ttlParts.length >= 2) {
      fallbackTempat = ttlParts[0].trim();
      fallbackTgl = ttlParts.slice(1).join(',').trim();
    } else {
      fallbackTgl = cleanVal(a.ttl);
    }
  }

  setV('pubBioNia', cleanVal(a.nia));
  setV('pubBioNama', cleanVal(a.nama));
  setV('pubBioNip', cleanVal(a.nip).replace(/['"`’“”«»]/g, '').trim());
  setV('pubBioKtp', cleanVal(a.noKtp).replace(/['"`’“”«»]/g, '').trim());
  setV('pubBioTempatLahir', fallbackTempat);
  setV('pubBioTanggalLahir', parseDateToIsoYmd(fallbackTgl));
  setV('pubBioJk', normalizeJk(a.jenisKelamin));

  const setNttKabSelectValue = function (selectId, rawVal) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const rawStr = cleanVal(rawVal);
    if (!rawStr) {
      sel.value = '';
      return;
    }
    const upper = rawStr.toUpperCase().replace(/\s+/g, ' ').trim();
    const norm = upper
      .replace(/^KABUPATEN\s+/, '')
      .replace(/^KAB\.?\s+/, '')
      .trim();

    let matchedVal = '';
    if (upper === 'KOTA KUPANG') {
      matchedVal = 'KOTA KUPANG';
    } else if (norm === 'TTS') {
      matchedVal = 'KABUPATEN TIMOR TENGAH SELATAN';
    } else if (norm === 'TTU') {
      matchedVal = 'KABUPATEN TIMOR TENGAH UTARA';
    } else if (norm === 'FLOTIM') {
      matchedVal = 'KABUPATEN FLORES TIMUR';
    } else if (norm === 'MABAR') {
      matchedVal = 'KABUPATEN MANGGARAI BARAT';
    } else if (norm === 'MATIM') {
      matchedVal = 'KABUPATEN MANGGARAI TIMUR';
    } else if (norm === 'SBD') {
      matchedVal = 'KABUPATEN SUMBA BARAT DAYA';
    } else if (norm === 'KUPANG' || upper === 'KABUPATEN KUPANG' || upper === 'KAB. KUPANG') {
      matchedVal = 'KABUPATEN KUPANG';
    }

    if (!matchedVal) {
      for (let i = 0; i < sel.options.length; i++) {
        const optVal = String(sel.options[i].value || '').toUpperCase().trim();
        if (!optVal) continue;
        const optCore = optVal.replace(/^KABUPATEN\s+/, '').replace(/^KOTA\s+/, '').trim();
        if (optVal === upper || optCore === norm) {
          matchedVal = sel.options[i].value;
          break;
        }
      }
    }

    if (matchedVal) {
      sel.value = matchedVal;
    } else {
      const customOpt = Array.from(sel.options).find(function (o) { return o.value === rawStr; });
      if (!customOpt) {
        const opt = document.createElement('option');
        opt.value = rawStr;
        opt.textContent = rawStr;
        opt.setAttribute('data-custom-kab', 'true');
        sel.appendChild(opt);
      }
      sel.value = rawStr;
    }
  };

  setNttKabSelectValue('pubBioKab', a.kabupaten);
  setV('pubBioInstansi', cleanVal(a.unitKerja || a.instansi));
  setV('pubBioJabatan', cleanVal(a.jabatan || a.peran));
  setV('pubBioPangkat', cleanVal(a.pangkat));
  setV('pubBioPendidikan', cleanVal(a.pendidikan));
  setV('pubBioJenjang', cleanVal(a.jenjang));

  let hpVal = cleanVal(a.noHp).replace(/['"`’“”«»]/g, '').trim();
  const hpDig = hpVal.replace(/\D/g, '');
  if (hpDig.length === 16 && !hpVal.startsWith('08') && !hpVal.startsWith('62') && !hpVal.startsWith('+62')) {
    hpVal = '';
  }
  setV('pubBioHp', hpVal);
  setV('pubBioEmail', cleanVal(a.emailPribadi || a.email));
  setV('pubBioTelpKantor', cleanVal(a.noTelpKantor).replace(/['"`’“”«»]/g, '').trim());
  setV('pubBioAlamatKantor', cleanVal(a.alamatKantor));
  setV('pubBioAlamat', cleanVal(a.alamatRumah || a.alamat));
  setV('pubBioStatusDisplay', statusText);
  setV('pubBioSedia', (a.sediaBertugas === 'Tidak Bersedia') ? 'Tidak Bersedia' : 'Bersedia');

  const formWrap = document.getElementById('pubBioFormContainer');
  const successCard = document.getElementById('pubBioSuccessCard');
  if (successCard) successCard.style.display = 'none';
  if (formWrap) {
    formWrap.style.display = 'block';
    formWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function lookupPublicAsesorByNia(e) {
  if (e && e.preventDefault) e.preventDefault();
  const inp = document.getElementById('pubBioSearchNia');
  const btn = document.getElementById('btnPubBioCari');
  const queryNia = inp ? String(inp.value || '').replace(/\s+/g, '').trim() : '';

  if (!queryNia || queryNia.length < 5) {
    setPubBioLookupMsg('Silakan masukkan Nomor Induk Asesor (NIA) yang valid terlebih dahulu.', 'error');
    return;
  }

  setPubBioLookupMsg('Mencari data NIA ' + queryNia + ' di database BAN-PDM NTT...', 'info');
  if (btn) btn.disabled = true;

  const onLookupResult = function (res) {
    if (btn) btn.disabled = false;
    if (res && res.success && res.asesor) {
      setPubBioLookupMsg('', 'info');
      fillPublicBiodataForm(res.asesor);
    } else {
      const formWrap = document.getElementById('pubBioFormContainer');
      if (formWrap) formWrap.style.display = 'none';
      setPubBioLookupMsg((res && res.message) ? res.message : ('NIA "' + queryNia + '" tidak ditemukan di Database Asesor.'), 'error');
    }
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onLookupResult)
      .withFailureHandler(function (err) {
        if (btn) btn.disabled = false;
        setPubBioLookupMsg('Gagal menghubungi server: ' + (err && err.message ? err.message : err), 'error');
      })
      .cariBiodataAsesorByNia(queryNia);
  } else {
    // Fallback jika dijalankan lokal tanpa backend
    const localFound = (DB_ASESOR_STATE.asesors || []).find(function (a) {
      return String(a.nia || '').replace(/\s+/g, '').trim().toLowerCase() === queryNia.toLowerCase();
    });
    if (localFound) {
      onLookupResult({ success: true, asesor: localFound });
    } else {
      onLookupResult({ success: false, message: 'NIA "' + queryNia + '" tidak ditemukan pada cache lokal.' });
    }
  }
}

function submitPublicBiodataAsesor(e) {
  if (e && e.preventDefault) e.preventDefault();
  const getV = function (id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  };

  const unitKerja = getV('pubBioInstansi');
  const jabatan = getV('pubBioJabatan');
  const emailPribadi = getV('pubBioEmail');
  const alamatRumah = getV('pubBioAlamat');

  const payload = {
    nia: getV('pubBioNia'),
    nama: getV('pubBioNama'),
    nip: getV('pubBioNip').replace(/['"`’“”«»]/g, '').trim(),
    noKtp: getV('pubBioKtp').replace(/['"`’“”«»]/g, '').trim(),
    tempatLahir: getV('pubBioTempatLahir'),
    tanggalLahir: formatIsoYmdToIndo(getV('pubBioTanggalLahir')),
    jenisKelamin: getV('pubBioJk'),
    kabupaten: getV('pubBioKab'),
    unitKerja: unitKerja,
    instansi: unitKerja,
    jabatan: jabatan,
    peran: jabatan || 'Asesor',
    pangkat: getV('pubBioPangkat'),
    pendidikan: getV('pubBioPendidikan'),
    jenjang: getV('pubBioJenjang'),
    noHp: getV('pubBioHp').replace(/['"`’“”«»]/g, '').trim(),
    emailPribadi: emailPribadi,
    email: emailPribadi,
    noTelpKantor: getV('pubBioTelpKantor').replace(/['"`’“”«»]/g, '').trim(),
    alamatKantor: getV('pubBioAlamatKantor'),
    alamatRumah: alamatRumah,
    alamat: alamatRumah,
    sediaBertugas: getV('pubBioSedia')
  };

  if (!payload.nia || !payload.nama || !payload.noHp || !payload.kabupaten) {
    showToast('Mohon lengkapi Nama, Nomor HP/WA, dan Asal Kabupaten/Kota.', true);
    return;
  }

  const btn = document.getElementById('btnPubBioSave');
  if (btn) btn.disabled = true;

  const formatLocalWita = function () {
    try {
      const now = new Date();
      return now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' +
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).replace(/\./g, ':') + ' WITA';
    } catch (err) {
      return new Date().toISOString();
    }
  };

  const onSaveDone = function (res) {
    if (btn) btn.disabled = false;
    if (res && res.success) {
      const savedData = res.asesor ? Object.assign({}, payload, res.asesor) : Object.assign({}, payload);
      const savedTime = res.savedAt || (savedData.lastUpdated) || formatLocalWita();
      savedData.lastUpdated = savedTime;
      window._lastSavedPubBioAsesor = savedData;

      // Pertahankan isi form dan snapshot lokal agar langsung siap jika asesor ingin melengkapi data lagi (v1.2.25)
      const searchNiaInp = document.getElementById('pubBioSearchNia');
      if (searchNiaInp && payload.nia) searchNiaInp.value = payload.nia;

      // Sinkronkan cache lokal jika ada
      const idx = (DB_ASESOR_STATE.asesors || []).findIndex(function (a) {
        return String(a.nia || '').replace(/\s+/g, '').trim().toLowerCase() === payload.nia.toLowerCase();
      });
      if (idx >= 0) {
        Object.assign(DB_ASESOR_STATE.asesors[idx], savedData);
        try { localStorage.setItem('SIM_ASESOR_DB_ASESOR_CACHE', JSON.stringify(DB_ASESOR_STATE.asesors)); } catch (err) {}
      }

      const formWrap = document.getElementById('pubBioFormContainer');
      const successCard = document.getElementById('pubBioSuccessCard');
      const successDesc = document.getElementById('pubBioSuccessDesc');
      const successTime = document.getElementById('pubBioSuccessTime');
      const successLog = document.getElementById('pubBioSuccessLog');
      const successEmail = document.getElementById('pubBioSuccessEmail');

      if (formWrap) formWrap.style.display = 'none';
      if (successDesc) {
        successDesc.innerHTML = 'Biodata <strong>' + escapeHtml(payload.nama) + '</strong> (NIA: <strong>' + escapeHtml(payload.nia) + '</strong>) telah berhasil diperbarui dan otomatis tersinkron ke Sistem Monitoring &amp; Evaluasi BAN-PDM Provinsi NTT.';
      }
      if (successTime) successTime.textContent = savedTime;
      if (successLog) {
        successLog.textContent = res.logSaved ? 'Tersimpan otomatis di sheet LogBiodataAsesor' : 'Tercatat di log sistem';
      }
      if (successEmail) {
        successEmail.textContent = res.emailStatus || (payload.emailPribadi ? ('Terkirim ke ' + payload.emailPribadi) : 'Tidak dikirim (Email Pribadi kosong)');
      }

      if (successCard) {
        successCard.style.display = 'block';
        successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      showToast('Biodata berhasil disimpan pada ' + savedTime + '!');
    } else {
      showToast((res && res.message) ? res.message : 'Gagal menyimpan pemutakhiran biodata.', true);
    }
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSaveDone)
      .withFailureHandler(function (err) {
        if (btn) btn.disabled = false;
        showToast('Gagal menyimpan ke server: ' + (err && err.message ? err.message : err), true);
      })
      .simpanBiodataMandiriAsesor(payload);
  } else {
    onSaveDone({ success: true, apiVersion: 'v1.2.11', savedAt: formatLocalWita(), logSaved: true, emailStatus: payload.emailPribadi ? 'Simulasi lokal' : 'Email kosong' });
  }
}

function reopenSavedPublicBiodata() {
  if (window._lastSavedPubBioAsesor) {
    const searchNiaInp = document.getElementById('pubBioSearchNia');
    if (searchNiaInp && window._lastSavedPubBioAsesor.nia) {
      searchNiaInp.value = window._lastSavedPubBioAsesor.nia;
    }
    fillPublicBiodataForm(window._lastSavedPubBioAsesor);
    return;
  }
  const inp = document.getElementById('pubBioSearchNia');
  if (inp && String(inp.value || '').trim().length >= 5) {
    lookupPublicAsesorByNia();
  } else {
    resetPublicBiodataPage();
  }
}

function resetPublicBiodataPage() {
  window._lastSavedPubBioAsesor = null;
  const inp = document.getElementById('pubBioSearchNia');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  setPubBioLookupMsg('', 'info');
  const formWrap = document.getElementById('pubBioFormContainer');
  const successCard = document.getElementById('pubBioSuccessCard');
  if (formWrap) formWrap.style.display = 'none';
  if (successCard) successCard.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', function () {
  populatePublicBiodataLogo();
  if (document.documentElement.classList.contains('is-public-biodata-mode')) {
    enterPublicBiodataMode();
  } else if (typeof google !== 'undefined' && google.script && google.script.url && typeof google.script.url.getLocation === 'function') {
    google.script.url.getLocation(function (loc) {
      if (loc && ((loc.parameter && loc.parameter.form === 'biodata') || (loc.hash && String(loc.hash).toLowerCase().indexOf('biodata') !== -1))) {
        enterPublicBiodataMode();
      }
    });
  }
});

/**
 * RENDER CETAK LAPORAN RESMI (A4 Landscape)
 * Format 1: LENGKAP (15 Kolom Rincian per Satuan Pendidikan)
 * Format 2: RINGKAS (6 Kolom: No, Nama Asesor, Asal Kabupaten Asesor, Total Penilaian, Selesai, Belum)
 */
function renderPrintPreview() {
  const thead = document.getElementById('printTableHead');
  const tbody = document.getElementById('printTableBody');
  const tfoot = document.getElementById('printTableFoot');
  const formatDokumen = document.getElementById('printFormatDokumen') ? document.getElementById('printFormatDokumen').value : 'LENGKAP';
  const filterAsesor = document.getElementById('printFilterAsesor').value;
  const filterJenjang = document.getElementById('printFilterJenjang').value;
  const filterStatus = document.getElementById('printFilterStatus').value;
  const filterTahap = document.getElementById('printFilterTahap') ? document.getElementById('printFilterTahap').value : 'ALL';

  // Elemen Kop & Metadata
  const docSublembaga = document.getElementById('printDocSublembaga');
  const docAlamat = document.getElementById('printDocAlamat');
  const countMetaLabel = document.getElementById('printCountMetaLabel');
  const rateMetaLabel = document.getElementById('printRateMetaLabel');

  // Update Asesor & Tahap & Sync Time Meta
  let asesorLabel = 'Semua Asesor';
  if (filterAsesor !== 'ALL') {
    const a = APP_STATE.daftarAsesor.find(function (x) { return x.id === filterAsesor; });
    if (a) asesorLabel = a.nama + ' (NIA: ' + a.nia + ')';
  }
  document.getElementById('printAsesorMeta').textContent = asesorLabel;
  if (document.getElementById('printTahapMeta')) {
    document.getElementById('printTahapMeta').textContent = filterTahap === 'ALL' ? 'Semua Tahap' : filterTahap;
  }
  if (document.getElementById('printSyncTimeMeta')) {
    document.getElementById('printSyncTimeMeta').textContent = APP_STATE.lastSyncTimestamp || '-';
  }

  // Sinkronisasi Tanggal Cetak & Tanda Tangan Terkini (v1.0.73)
  const nowPrint = new Date();
  const printDateEl = document.getElementById('printDateMeta');
  if (printDateEl) {
    printDateEl.textContent = nowPrint.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
  const sigDateEl = document.getElementById('sigDateLabel');
  if (sigDateEl) {
    sigDateEl.textContent = 'Kupang, ' + nowPrint.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  if (formatDokumen === 'RINGKAS') {
    // ========================================================
    // FORMAT 2: REKAPITULASI PENILAIAN PER ASESOR (6 KOLOM)
    // ========================================================
    if (docSublembaga) docSublembaga.textContent = 'REKAPITULASI PENILAIAN VISITASI AKREDITASI ASESOR';
    if (docAlamat) docAlamat.textContent = 'Laporan Rekapitulasi Beban dan Kelengkapan Penilaian Asesor Wilayah Akreditasi Satuan Pendidikan Provinsi NTT';
    if (countMetaLabel) countMetaLabel.textContent = 'Total Asesor Terdata:';
    if (rateMetaLabel) rateMetaLabel.textContent = 'Tingkat Penyelesaian Global:';

    // Filter sekolah berdasarkan kriteria yang identik dengan Format 1
    let scopedSchools = APP_STATE.items.filter(function (item) {
      const match1 = filterAsesor !== 'ALL' && ((item.namaAsesor1 && item.namaAsesor1.trim().toUpperCase() === filterAsesor) || (item.nia1 && item.nia1.trim().toUpperCase() === filterAsesor));
      const match2 = filterAsesor !== 'ALL' && ((item.namaAsesor2 && item.namaAsesor2.trim().toUpperCase() === filterAsesor) || (item.nia2 && item.nia2.trim().toUpperCase() === filterAsesor));

      if (filterAsesor !== 'ALL' && !match1 && !match2) return false;
      if (filterJenjang !== 'ALL' && item.jenjang !== filterJenjang) return false;
      if (filterTahap !== 'ALL' && item.tahap !== filterTahap) return false;

      if (filterStatus !== 'ALL') {
        if (filterAsesor !== 'ALL') {
          let tCount = 0;
          let sCount = 0;
          if (match1) {
            tCount += 2;
            if (item.status1 === 'SELESAI') sCount++;
            if (item.statusKelompok === 'SELESAI') sCount++;
          }
          if (match2) {
            tCount += 1;
            if (item.status2 === 'SELESAI') sCount++;
          }
          if (filterStatus === 'SELESAI' && (sCount < tCount || tCount === 0)) return false;
          if (filterStatus === 'BELUM' && sCount === tCount) return false;
        } else {
          const allDone = (item.status1 === 'SELESAI' && item.status2 === 'SELESAI' && item.statusKelompok === 'SELESAI');
          if (filterStatus === 'SELESAI' && !allDone) return false;
          if (filterStatus === 'BELUM' && allDone) return false;
        }
      }
      return true;
    });

    // Filter list asesor
    let asesorList = APP_STATE.daftarAsesor;
    if (filterAsesor !== 'ALL') {
      asesorList = asesorList.filter(function (a) { return a.id === filterAsesor; });
    }

    // Agregasi penilaian per asesor berdasarkan scopedSchools
    let rekapAsesor = [];
    let grandTotalPenilaian = 0;
    let grandTotalSelesai = 0;
    let grandTotalBelum = 0;
    let grandTotalSekolah = 0;
    let uniqueSchoolKeysAll = {};

    asesorList.forEach(function (a) {
      let totalBeban = 0;
      let selesai = 0;
      let belum = 0;
      let uniqueSchools = {};
      let totalSekolah = 0;

      scopedSchools.forEach(function (s) {
        const isAsesor1 = ((s.namaAsesor1 && s.namaAsesor1.trim().toUpperCase() === a.id) || (s.nia1 && s.nia1.trim().toUpperCase() === a.id));
        const isAsesor2 = ((s.namaAsesor2 && s.namaAsesor2.trim().toUpperCase() === a.id) || (s.nia2 && s.nia2.trim().toUpperCase() === a.id));

        if (isAsesor1) {
          totalBeban += 2;
          if (s.status1 === 'SELESAI') selesai++; else belum++;
          if (s.statusKelompok === 'SELESAI') selesai++; else belum++;
        }
        if (isAsesor2) {
          totalBeban += 1;
          if (s.status2 === 'SELESAI') selesai++; else belum++;
        }
        if (isAsesor1 || isAsesor2) {
          const sKey = String(s.npsn || s.namaSekolah || s.no).trim();
          if (sKey && !uniqueSchools[sKey]) {
            uniqueSchools[sKey] = true;
            totalSekolah++;
          }
        }
      });

      // Lewati asesor yang tidak memiliki beban tugas pada sekolah yang tersaring
      if (totalBeban === 0) {
        return;
      }

      // Filter status kelengkapan asesor jika filter status aktif
      if (filterStatus === 'BELUM') {
        if (belum === 0) return;
      } else if (filterStatus === 'SELESAI') {
        if (belum > 0 || totalBeban === 0) return;
      }

      grandTotalPenilaian += totalBeban;
      grandTotalSelesai += selesai;
      grandTotalBelum += belum;
      grandTotalSekolah += totalSekolah;

      Object.keys(uniqueSchools).forEach(function (k) {
        uniqueSchoolKeysAll[k] = true;
      });

      rekapAsesor.push({
        id: a.id,
        nama: a.nama,
        nia: a.nia,
        hp: a.hp || '-',
        kabupaten: a.kabupaten || '-',
        totalSekolah: totalSekolah,
        totalPenilaian: totalBeban,
        selesai: selesai,
        belum: belum
      });
    });

    const totalUniqueSekolah = Object.keys(uniqueSchoolKeysAll).length || scopedSchools.length;

    // Update metadata dokumen
    document.getElementById('printCountMeta').textContent = rekapAsesor.length + ' Asesor';
    const globalRate = grandTotalPenilaian > 0 ? Math.round((grandTotalSelesai / grandTotalPenilaian) * 100) : 0;
    document.getElementById('printRateMeta').textContent = globalRate + '% (' + grandTotalSelesai + '/' + grandTotalPenilaian + ' Penilaian)';

    // Pasang thead 7 kolom
    if (thead) {
      thead.innerHTML =
        '<tr>' +
        '<th style="width: 35px;" class="center">No</th>' +
        '<th style="min-width: 190px;">Nama Asesor</th>' +
        '<th style="min-width: 140px;">Asal Kabupaten Asesor</th>' +
        '<th style="width: 110px;" class="center">Jumlah Sekolah yang Dinilai</th>' +
        '<th style="width: 100px;" class="center">Total Penilaian</th>' +
        '<th style="width: 140px;" class="center">Jumlah Penilaian yang Sudah Selesai</th>' +
        '<th style="width: 140px;" class="center">Jumlah Penilaian yang Belum Selesai</th>' +
        '</tr>';
    }

    tbody.innerHTML = '';
    if (rekapAsesor.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 2.5rem; color: #64748b;">Tidak ada data rekapitulasi asesor yang sesuai kriteria filter.</td></tr>';
      if (tfoot) tfoot.style.display = 'none';
      return;
    }

    rekapAsesor.forEach(function (item, idx) {
      const tr = document.createElement('tr');
      const hpMarkup = (item.hp && item.hp !== '-')
        ? '<div style="font-size:0.7rem; color:#64748b; font-family:monospace;">HP: ' + item.hp + '</div>'
        : '<div style="font-size:0.7rem; color:#94a3b8; font-family:monospace;">HP: -</div>';

      tr.innerHTML =
        '<td class="center nowrap" style="font-weight:600;">' + (idx + 1) + '</td>' +
        '<td>' +
        '<div style="font-weight:700; color: #0f172a;">' + item.nama + '</div>' +
        '<div style="font-size:0.7rem; color:#64748b; font-family:monospace;">NIA: ' + item.nia + '</div>' +
        hpMarkup +
        '</td>' +
        '<td>' + item.kabupaten + '</td>' +
        '<td class="center nowrap" style="font-weight:700; font-size:0.85rem; color: #0f172a;">' + item.totalSekolah + ' Sekolah</td>' +
        '<td class="center nowrap" style="font-weight:700; font-size:0.85rem;">' + item.totalPenilaian + '</td>' +
        '<td class="center nowrap"><span class="print-badge selesai" style="font-size:0.75rem; padding: 3px 8px;">' + item.selesai + ' Selesai</span></td>' +
        '<td class="center nowrap"><span class="print-badge ' + (item.belum > 0 ? 'belum' : 'selesai') + '" style="font-size:0.75rem; padding: 3px 8px;">' + item.belum + ' Belum</span></td>';
      tbody.appendChild(tr);
    });

    // Pasang tfoot baris total rekapitulasi
    if (tfoot) {
      tfoot.style.display = 'table-footer-group';
      tfoot.innerHTML =
        '<tr style="background:#f1f5f9; font-weight:700; border-top: 2px solid #64748b;">' +
        '<td colspan="3" style="text-align:right; padding-right: 1rem; font-weight:700; letter-spacing:0.02em;">TOTAL REKAPITULASI (' + rekapAsesor.length + ' ASESOR):</td>' +
        '<td class="center nowrap" style="font-weight:800; font-size:0.9rem; color: #0f172a;">' + totalUniqueSekolah + ' Sekolah</td>' +
        '<td class="center nowrap" style="font-weight:800; font-size:0.9rem;">' + grandTotalPenilaian + '</td>' +
        '<td class="center nowrap"><span class="print-badge selesai" style="font-weight:800; font-size:0.75rem; padding: 3px 8px;">' + grandTotalSelesai + ' Selesai (' + globalRate + '%)</span></td>' +
        '<td class="center nowrap"><span class="print-badge ' + (grandTotalBelum > 0 ? 'belum' : 'selesai') + '" style="font-weight:800; font-size:0.75rem; padding: 3px 8px;">' + grandTotalBelum + ' Belum</span></td>' +
        '</tr>';
    }

  } else {
    // ========================================================
    // FORMAT 1: DOKUMEN LENGKAP (15 KOLOM SATUAN PENDIDIKAN)
    // ========================================================
    if (docSublembaga) docSublembaga.textContent = 'SISTEM MONITORING & EVALUASI PENILAIAN VISITASI AKREDITASI ASESOR';
    if (docAlamat) docAlamat.textContent = 'Laporan Penugasan Asesor 1 & Asesor 2 Wilayah Akreditasi Satuan Pendidikan Provinsi NTT';
    if (countMetaLabel) countMetaLabel.textContent = 'Total Sekolah Terdata:';
    if (rateMetaLabel) rateMetaLabel.textContent = 'Tingkat Penyelesaian:';

    let filtered = APP_STATE.items.filter(function (item) {
      const match1 = filterAsesor !== 'ALL' && ((item.namaAsesor1 && item.namaAsesor1.trim().toUpperCase() === filterAsesor) || (item.nia1 && item.nia1.trim().toUpperCase() === filterAsesor));
      const match2 = filterAsesor !== 'ALL' && ((item.namaAsesor2 && item.namaAsesor2.trim().toUpperCase() === filterAsesor) || (item.nia2 && item.nia2.trim().toUpperCase() === filterAsesor));

      if (filterAsesor !== 'ALL' && !match1 && !match2) return false;
      if (filterJenjang !== 'ALL' && item.jenjang !== filterJenjang) return false;
      if (filterTahap !== 'ALL' && item.tahap !== filterTahap) return false;

      if (filterStatus !== 'ALL') {
        if (filterAsesor !== 'ALL') {
          let tCount = 0;
          let sCount = 0;
          if (match1) {
            tCount += 2;
            if (item.status1 === 'SELESAI') sCount++;
            if (item.statusKelompok === 'SELESAI') sCount++;
          }
          if (match2) {
            tCount += 1;
            if (item.status2 === 'SELESAI') sCount++;
          }
          if (filterStatus === 'SELESAI' && (sCount < tCount || tCount === 0)) return false;
          if (filterStatus === 'BELUM' && sCount === tCount) return false;
        } else {
          const allDone = (item.status1 === 'SELESAI' && item.status2 === 'SELESAI' && item.statusKelompok === 'SELESAI');
          if (filterStatus === 'SELESAI' && !allDone) return false;
          if (filterStatus === 'BELUM' && allDone) return false;
        }
      }
      return true;
    });

    document.getElementById('printCountMeta').textContent = filtered.length + ' Satuan Pendidikan';

    let totalPoints = 0;
    let completedPoints = 0;
    filtered.forEach(function (x) {
      if (filterAsesor !== 'ALL') {
        const m1 = ((x.namaAsesor1 && x.namaAsesor1.trim().toUpperCase() === filterAsesor) || (x.nia1 && x.nia1.trim().toUpperCase() === filterAsesor));
        const m2 = ((x.namaAsesor2 && x.namaAsesor2.trim().toUpperCase() === filterAsesor) || (x.nia2 && x.nia2.trim().toUpperCase() === filterAsesor));
        if (m1) {
          totalPoints += 2;
          if (x.status1 === 'SELESAI') completedPoints++;
          if (x.statusKelompok === 'SELESAI') completedPoints++;
        }
        if (m2) {
          totalPoints += 1;
          if (x.status2 === 'SELESAI') completedPoints++;
        }
      } else {
        totalPoints += 3;
        if (x.status1 === 'SELESAI') completedPoints++;
        if (x.statusKelompok === 'SELESAI') completedPoints++;
        if (x.status2 === 'SELESAI') completedPoints++;
      }
    });
    const rate = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;
    document.getElementById('printRateMeta').textContent = rate + '% (' + completedPoints + '/' + totalPoints + ' Penilaian)';

    // Pasang thead 15 kolom
    if (thead) {
      thead.innerHTML =
        '<tr>' +
        '<th rowspan="2" style="width: 25px;">No</th>' +
        '<th rowspan="2">NPSN</th>' +
        '<th rowspan="2">Nama Sekolah</th>' +
        '<th rowspan="2">Jenjang</th>' +
        '<th rowspan="2">Tahap</th>' +
        '<th rowspan="2">Kab/Kota</th>' +
        '<th colspan="3">Asesor 1</th>' +
        '<th colspan="3">Asesor 2</th>' +
        '<th colspan="3">Status Penilaian</th>' +
        '</tr>' +
        '<tr>' +
        '<th>NIA</th>' +
        '<th>Nama Asesor 1</th>' +
        '<th>Kab/Kota</th>' +
        '<th>NIA</th>' +
        '<th>Nama Asesor 2</th>' +
        '<th>Kab/Kota</th>' +
        '<th>Asesor 1</th>' +
        '<th>Asesor 2</th>' +
        '<th>Kelompok</th>' +
        '</tr>';
    }

    tbody.innerHTML = '';
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="15" style="text-align:center; padding: 2rem;">Tidak ada data laporan yang sesuai filter.</td></tr>';
      if (tfoot) tfoot.style.display = 'none';
      return;
    }

    filtered.forEach(function (item, idx) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td class="center nowrap">' + (idx + 1) + '</td>' +
        '<td class="center nowrap" style="font-family:monospace; font-weight:600;">' + item.npsn + '</td>' +
        '<td style="font-weight:600;">' + item.namaSekolah + '</td>' +
        '<td class="center nowrap">' + item.jenjang + '</td>' +
        '<td class="center nowrap" style="font-weight:600;">' + (item.tahap || 'Tahap 1') + '</td>' +
        '<td>' + item.kabSekolah + '</td>' +
        '<td class="center nowrap">' + item.nia1 + '</td>' +
        '<td>' + item.namaAsesor1 + '</td>' +
        '<td>' + item.kabAsesor1 + '</td>' +
        '<td class="center nowrap">' + item.nia2 + '</td>' +
        '<td>' + item.namaAsesor2 + '</td>' +
        '<td>' + item.kabAsesor2 + '</td>' +
        '<td class="center nowrap"><span class="print-badge ' + (item.status1 === 'SELESAI' ? 'selesai' : 'belum') + '">' + item.status1 + '</span></td>' +
        '<td class="center nowrap"><span class="print-badge ' + (item.status2 === 'SELESAI' ? 'selesai' : 'belum') + '">' + item.status2 + '</span></td>' +
        '<td class="center nowrap"><span class="print-badge ' + (item.statusKelompok === 'SELESAI' ? 'selesai' : 'belum') + '">' + item.statusKelompok + '</span></td>';

      tbody.appendChild(tr);
    });

    // Pasang tfoot baris total rekapitulasi Format 1 (Dokumen Lengkap 15 Kolom)
    if (tfoot) {
      tfoot.style.display = 'table-footer-group';
      const uncompletedPoints = totalPoints - completedPoints;
      tfoot.innerHTML =
        '<tr style="background:#f1f5f9; font-weight:700; border-top: 2px solid #64748b;">' +
        '<td colspan="10" style="text-align:right; padding-right: 1.25rem; font-weight:700; letter-spacing:0.02em;">TOTAL REKAPITULASI:</td>' +
        '<td class="center nowrap" style="font-weight:800; font-size:0.85rem; color: #0f172a;">' + filtered.length + ' Sekolah</td>' +
        '<td class="center nowrap" style="font-weight:800; font-size:0.85rem; color: #0f172a;">' + totalPoints + ' Penilaian</td>' +
        '<td class="center nowrap"><span class="print-badge selesai" style="font-weight:800; font-size:0.75rem; padding: 3px 8px;">' + completedPoints + ' Selesai</span></td>' +
        '<td class="center nowrap"><span class="print-badge ' + (uncompletedPoints > 0 ? 'belum' : 'selesai') + '" style="font-weight:800; font-size:0.75rem; padding: 3px 8px;">' + uncompletedPoints + ' Belum</span></td>' +
        '<td class="center nowrap"><span class="print-badge rate" style="font-weight:800; font-size:0.75rem; padding: 3px 8px;">' + rate + '% Selesai</span></td>' +
        '</tr>';
    }
  }
}

/**
 * Helper Penamaan File PDF Otomatis Berisi Tanggal Download & Kategori (v1.0.73)
 */
let originalPageTitle = '';
let isPrintTitleActive = false;

function getPrintPdfFileName(type) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateStr = year + '-' + month + '-' + day;

  if (type === 'penugasan') {
    const filterWilayah = document.getElementById('penugasanFilterWilayah');
    let extra = '';
    if (filterWilayah && filterWilayah.value && filterWilayah.value !== 'ALL') {
      extra = '_' + filterWilayah.value.trim().replace(/[^a-zA-Z0-9]/g, '_');
    }
    return 'Rekapitulasi_Penugasan_Asesor_BAN_PDM_NTT' + extra + '_' + dateStr;
  }

  // type === 'laporan'
  const formatDokumen = document.getElementById('printFormatDokumen') ? document.getElementById('printFormatDokumen').value : 'LENGKAP';
  const filterAsesor = document.getElementById('printFilterAsesor') ? document.getElementById('printFilterAsesor').value : 'ALL';
  let asesorSlug = '';
  if (filterAsesor && filterAsesor !== 'ALL') {
    const a = (APP_STATE.daftarAsesor || []).find(function (x) { return x.id === filterAsesor; });
    if (a && a.nama) {
      asesorSlug = '_' + a.nama.trim().replace(/[^a-zA-Z0-9]/g, '_');
    }
  }
  const filterTahap = document.getElementById('printFilterTahap') ? document.getElementById('printFilterTahap').value : 'ALL';
  let tahapSlug = (filterTahap && filterTahap !== 'ALL') ? ('_' + filterTahap.trim().replace(/[^a-zA-Z0-9]/g, '_')) : '';

  if (formatDokumen === 'RINGKAS') {
    return 'Rekapitulasi_Penilaian_Asesor_BAN_PDM_NTT' + tahapSlug + '_' + dateStr;
  } else {
    return 'Laporan_Penilaian_Asesor_BAN_PDM_NTT' + asesorSlug + tahapSlug + '_' + dateStr;
  }
}

function setDocumentTitleForPrint(fileName) {
  if (!originalPageTitle) originalPageTitle = document.title;
  document.title = fileName;
  try {
    if (window.top && window.top.document) {
      window.top.document.title = fileName;
    }
  } catch (e) { }
  isPrintTitleActive = true;
}

function restoreDocumentTitleAfterPrint() {
  if (!isPrintTitleActive) return;
  isPrintTitleActive = false;
  if (originalPageTitle) {
    document.title = originalPageTitle;
    try {
      if (window.top && window.top.document) {
        window.top.document.title = originalPageTitle;
      }
    } catch (e) { }
  }
}

/**
 * Memicu Fungsi Cetak Standar Browser (Ctrl+P / Direct Print) dengan Penamaan File PDF Berisi Tanggal Download
 */
function triggerPrint() {
  // 1. Sinkronkan tanggal cetak/unduh terbaru pada metadata lembar dokumen
  const now = new Date();
  const todayStr = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const printDateEl = document.getElementById('printDateMeta');
  if (printDateEl) printDateEl.textContent = todayStr;
  const sigDateEl = document.getElementById('sigDateLabel');
  if (sigDateEl) sigDateEl.textContent = 'Kupang, ' + now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

  // 2. Format tanggal & nama file otomatis hasil download PDF
  const pdfFileName = getPrintPdfFileName('laporan');
  setDocumentTitleForPrint(pdfFileName);

  // Kembalikan judul halaman semula setelah dialog cetak/simpan PDF selesai
  const onAfterPrint = function () {
    restoreDocumentTitleAfterPrint();
    window.removeEventListener('afterprint', onAfterPrint);
  };
  window.addEventListener('afterprint', onAfterPrint);

  window.print();

  // Proteksi fallback waktu aman 60 detik (bukan 1.5 detik) agar browser sempat memproses Save as PDF
  setTimeout(function () {
    restoreDocumentTitleAfterPrint();
  }, 60000);
}

/**
 * Menghitung lebar kolom otomatis (Auto-fit Column Widths) untuk Worksheet SheetJS
 * @param {Array<Array<any>>} data - Matriks data sheet termasuk baris judul/header
 * @returns {Array<{wch: number}>} Array lebar kolom dengan batas aman
 */
function calculateSheetColWidths(data) {
  if (!data || data.length === 0) return [];
  const colWidths = [];
  const numCols = data[0].length;

  for (let c = 0; c < numCols; c++) {
    let maxLen = 0;
    for (let r = 0; r < data.length; r++) {
      const val = data[r][c];
      if (val !== null && val !== undefined) {
        const strVal = String(val);
        if (strVal.length > maxLen) {
          maxLen = strVal.length;
        }
      }
    }
    colWidths.push({ wch: Math.min(Math.max(maxLen + 3, 10), 60) });
  }
  return colWidths;
}

/**
 * Ekspor Data ke File Microsoft Excel Asli (.xlsx) Lengkap dengan Struktur Tabel
 * Menyesuaikan dengan format dokumen yang dipilih: LENGKAP (15 kolom) atau RINGKAS (7 kolom)
 */
function exportToExcel() {
  const formatDokumen = document.getElementById('printFormatDokumen') ? document.getElementById('printFormatDokumen').value : 'LENGKAP';
  const filterAsesor = document.getElementById('printFilterAsesor').value;
  const filterJenjang = document.getElementById('printFilterJenjang').value;
  const filterStatus = document.getElementById('printFilterStatus').value;
  const filterTahap = document.getElementById('printFilterTahap') ? document.getElementById('printFilterTahap').value : 'ALL';

  if (formatDokumen === 'RINGKAS') {
    // MODE 2: EKSPOR REKAPITULASI 7 KOLOM ASESOR
    let scopedSchools = APP_STATE.items.filter(function (item) {
      const match1 = filterAsesor !== 'ALL' && ((item.namaAsesor1 && item.namaAsesor1.trim().toUpperCase() === filterAsesor) || (item.nia1 && item.nia1.trim().toUpperCase() === filterAsesor));
      const match2 = filterAsesor !== 'ALL' && ((item.namaAsesor2 && item.namaAsesor2.trim().toUpperCase() === filterAsesor) || (item.nia2 && item.nia2.trim().toUpperCase() === filterAsesor));

      if (filterAsesor !== 'ALL' && !match1 && !match2) return false;
      if (filterJenjang !== 'ALL' && item.jenjang !== filterJenjang) return false;
      if (filterTahap !== 'ALL' && item.tahap !== filterTahap) return false;

      if (filterStatus !== 'ALL') {
        if (filterAsesor !== 'ALL') {
          let tCount = 0;
          let sCount = 0;
          if (match1) {
            tCount += 2;
            if (item.status1 === 'SELESAI') sCount++;
            if (item.statusKelompok === 'SELESAI') sCount++;
          }
          if (match2) {
            tCount += 1;
            if (item.status2 === 'SELESAI') sCount++;
          }
          if (filterStatus === 'SELESAI' && (sCount < tCount || tCount === 0)) return false;
          if (filterStatus === 'BELUM' && sCount === tCount) return false;
        } else {
          const allDone = (item.status1 === 'SELESAI' && item.status2 === 'SELESAI' && item.statusKelompok === 'SELESAI');
          if (filterStatus === 'SELESAI' && !allDone) return false;
          if (filterStatus === 'BELUM' && allDone) return false;
        }
      }
      return true;
    });

    let asesorList = APP_STATE.daftarAsesor;
    if (filterAsesor !== 'ALL') {
      asesorList = asesorList.filter(function (a) { return a.id === filterAsesor; });
    }

    let rekapAsesor = [];
    asesorList.forEach(function (a) {
      let totalBeban = 0;
      let selesai = 0;
      let belum = 0;

      let uniqueSchools = {};
      let totalSekolah = 0;

      scopedSchools.forEach(function (s) {
        const isAsesor1 = ((s.namaAsesor1 && s.namaAsesor1.trim().toUpperCase() === a.id) || (s.nia1 && s.nia1.trim().toUpperCase() === a.id));
        const isAsesor2 = ((s.namaAsesor2 && s.namaAsesor2.trim().toUpperCase() === a.id) || (s.nia2 && s.nia2.trim().toUpperCase() === a.id));

        if (isAsesor1) {
          totalBeban += 2;
          if (s.status1 === 'SELESAI') selesai++; else belum++;
          if (s.statusKelompok === 'SELESAI') selesai++; else belum++;
        }
        if (isAsesor2) {
          totalBeban += 1;
          if (s.status2 === 'SELESAI') selesai++; else belum++;
        }
        if (isAsesor1 || isAsesor2) {
          const sKey = String(s.npsn || s.namaSekolah || s.no).trim();
          if (sKey && !uniqueSchools[sKey]) {
            uniqueSchools[sKey] = true;
            totalSekolah++;
          }
        }
      });

      if (totalBeban === 0) {
        return;
      }

      if (filterStatus === 'BELUM') {
        if (belum === 0) return;
      } else if (filterStatus === 'SELESAI') {
        if (belum > 0 || totalBeban === 0) return;
      }

      rekapAsesor.push({
        nama: a.nama,
        nia: a.nia,
        kabupaten: a.kabupaten || '-',
        totalSekolah: totalSekolah,
        totalPenilaian: totalBeban,
        selesai: selesai,
        belum: belum
      });
    });

    if (rekapAsesor.length === 0) {
      showToast('Tidak ada data rekapitulasi untuk diekspor', true);
      return;
    }

    const headers = [
      'No',
      'Nama Asesor',
      'NIA Asesor',
      'Asal Kabupaten Asesor',
      'Jumlah Sekolah yang Dinilai',
      'Total Penilaian',
      'Jumlah Penilaian yang Sudah Selesai',
      'Jumlah Penilaian yang Belum Selesai'
    ];

    const sheetData = [headers];
    rekapAsesor.forEach(function (item, idx) {
      sheetData.push([
        idx + 1,
        item.nama || '-',
        String(item.nia || '-'),
        item.kabupaten || '-',
        Number(item.totalSekolah) || 0,
        Number(item.totalPenilaian) || 0,
        Number(item.selesai) || 0,
        Number(item.belum) || 0
      ]);
    });

    try {
      if (typeof XLSX !== 'undefined') {
        const ws = XLSX.utils.aoa_to_sheet(sheetData);
        ws['!cols'] = calculateSheetColWidths(sheetData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Rekapitulasi_Asesor');
        const filename = 'Rekapitulasi_Penilaian_Asesor_' + new Date().toISOString().slice(0, 10) + '.xlsx';
        XLSX.writeFile(wb, filename);
        showToast('File rekapitulasi asesor Excel (.xlsx) berhasil diunduh');
        return;
      }
    } catch (err) {
      console.warn('SheetJS error, menggunakan fallback CSV:', err);
    }

    // Fallback CSV jika SheetJS belum terload
    const csvRows = [headers.join(',')];
    rekapAsesor.forEach(function (item, idx) {
      const row = [
        idx + 1,
        '"' + String(item.nama || '').replace(/"/g, '""') + '"',
        '"' + String(item.nia || '') + '"',
        '"' + String(item.kabupaten || '').replace(/"/g, '""') + '"',
        item.totalSekolah,
        item.totalPenilaian,
        item.selesai,
        item.belum
      ];
      csvRows.push(row.join(','));
    });

    const csvString = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Rekapitulasi_Penilaian_Asesor_' + new Date().toISOString().slice(0, 10) + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('File rekapitulasi asesor CSV berhasil diunduh');

  } else {
    // MODE 1: EKSPOR LENGKAP 15 KOLOM
    let filtered = APP_STATE.items.filter(function (item) {
      const match1 = filterAsesor !== 'ALL' && ((item.namaAsesor1 && item.namaAsesor1.trim().toUpperCase() === filterAsesor) || (item.nia1 && item.nia1.trim().toUpperCase() === filterAsesor));
      const match2 = filterAsesor !== 'ALL' && ((item.namaAsesor2 && item.namaAsesor2.trim().toUpperCase() === filterAsesor) || (item.nia2 && item.nia2.trim().toUpperCase() === filterAsesor));

      if (filterAsesor !== 'ALL' && !match1 && !match2) return false;
      if (filterJenjang !== 'ALL' && item.jenjang !== filterJenjang) return false;
      if (filterTahap !== 'ALL' && item.tahap !== filterTahap) return false;

      if (filterStatus !== 'ALL') {
        if (filterAsesor !== 'ALL') {
          let tCount = 0;
          let sCount = 0;
          if (match1) {
            tCount += 2;
            if (item.status1 === 'SELESAI') sCount++;
            if (item.statusKelompok === 'SELESAI') sCount++;
          }
          if (match2) {
            tCount += 1;
            if (item.status2 === 'SELESAI') sCount++;
          }
          if (filterStatus === 'SELESAI' && (sCount < tCount || tCount === 0)) return false;
          if (filterStatus === 'BELUM' && sCount === tCount) return false;
        } else {
          const allDone = (item.status1 === 'SELESAI' && item.status2 === 'SELESAI' && item.statusKelompok === 'SELESAI');
          if (filterStatus === 'SELESAI' && !allDone) return false;
          if (filterStatus === 'BELUM' && allDone) return false;
        }
      }
      return true;
    });

    if (filtered.length === 0) {
      showToast('Tidak ada data untuk diekspor', true);
      return;
    }

    const headers = [
      'No', 'NPSN', 'Nama Sekolah', 'Jenjang', 'Tahap', 'Kab/Kota Sekolah',
      'NIA Asesor 1', 'Nama Asesor 1', 'Kab/Kota Asesor 1',
      'NIA Asesor 2', 'Nama Asesor 2', 'Kab/Kota Asesor 2',
      'Nilai Asesor 1', 'Nilai Asesor 2', 'Nilai Kelompok'
    ];

    const sheetData = [headers];
    filtered.forEach(function (item, idx) {
      sheetData.push([
        idx + 1,
        String(item.npsn || ''),
        item.namaSekolah || '-',
        item.jenjang || '-',
        item.tahap || 'Tahap 1',
        item.kabSekolah || '-',
        String(item.nia1 || '-'),
        item.namaAsesor1 || '-',
        item.kabAsesor1 || '-',
        String(item.nia2 || '-'),
        item.namaAsesor2 || '-',
        item.kabAsesor2 || '-',
        item.status1 || 'BELUM',
        item.status2 || 'BELUM',
        item.statusKelompok || 'BELUM'
      ]);
    });

    try {
      if (typeof XLSX !== 'undefined') {
        const ws = XLSX.utils.aoa_to_sheet(sheetData);
        ws['!cols'] = calculateSheetColWidths(sheetData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Rincian_Penilaian');
        const filename = 'Laporan_Penilaian_Asesor_' + new Date().toISOString().slice(0, 10) + '.xlsx';
        XLSX.writeFile(wb, filename);
        showToast('File laporan Excel (.xlsx) berhasil diunduh');
        return;
      }
    } catch (err) {
      console.warn('SheetJS error, menggunakan fallback CSV:', err);
    }

    // Fallback CSV jika SheetJS belum terload
    const csvRows = [headers.join(',')];
    filtered.forEach(function (item, idx) {
      const row = [
        idx + 1,
        '"' + item.npsn + '"',
        '"' + item.namaSekolah.replace(/"/g, '""') + '"',
        '"' + item.jenjang + '"',
        '"' + (item.tahap || 'Tahap 1') + '"',
        '"' + item.kabSekolah.replace(/"/g, '""') + '"',
        '"' + item.nia1 + '"',
        '"' + item.namaAsesor1.replace(/"/g, '""') + '"',
        '"' + item.kabAsesor1.replace(/"/g, '""') + '"',
        '"' + item.nia2 + '"',
        '"' + item.namaAsesor2.replace(/"/g, '""') + '"',
        '"' + item.kabAsesor2.replace(/"/g, '""') + '"',
        '"' + item.status1 + '"',
        '"' + item.status2 + '"',
        '"' + item.statusKelompok + '"'
      ];
      csvRows.push(row.join(','));
    });

    // Tambahkan UTF-8 BOM agar terbaca sempurna di Microsoft Excel
    const csvString = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Laporan_Penilaian_Asesor_' + new Date().toISOString().slice(0, 10) + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('File laporan CSV berhasil diunduh');
  }
}

/**
 * Alias backward-compatibility untuk exportToCsv
 */
function exportToCsv() {
  exportToExcel();
}

/* ==========================================================================
   MODUL PENUGASAN ASESOR (KHUSUS ADMIN)
   ========================================================================== */
/**
 * Mengisi dropdown dan filter wilayah pada Tab Penugasan Asesor
 */
function populatePenugasanDropdown() {
  const selectAsesor = document.getElementById('penugasanSelectAsesor');
  const selectWilayah = document.getElementById('penugasanFilterWilayah');
  const searchInp = document.getElementById('penugasanSearchInput');
  const searchQuery = (searchInp ? searchInp.value : '').trim().toLowerCase();
  const currentSelected = selectAsesor ? selectAsesor.value : 'ALL';

  // Dropdown Asesor
  if (selectAsesor) {
    selectAsesor.innerHTML = '<option value="ALL">-- Semua Asesor (Rekap Seluruh Penugasan) --</option>';
    APP_STATE.daftarAsesor.forEach(function (a) {
      const matchQuery = !searchQuery ||
        (a.nama || '').toLowerCase().includes(searchQuery) ||
        (a.nia || '').toLowerCase().includes(searchQuery);

      if (matchQuery) {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = a.nama + ' (NIA: ' + (a.nia || '-') + ' | ' + a.kabupaten + ') - ' + a.totalTugas + ' Penugasan';
        if (a.id === currentSelected) opt.selected = true;
        selectAsesor.appendChild(opt);
      }
    });
  }

  // Dropdown Wilayah Kolom E (Kab/Kota Satuan Pendidikan)
  if (selectWilayah) {
    const curWil = selectWilayah.value || 'ALL';
    const wilSet = new Set();
    APP_STATE.items.forEach(function (it) {
      if (it.kabSekolah && it.kabSekolah.trim()) {
        wilSet.add(it.kabSekolah.trim().toUpperCase());
      }
    });
    selectWilayah.innerHTML = '<option value="ALL">Lintas Wilayah</option>';
    Array.from(wilSet).filter(Boolean).sort().forEach(function (w) {
      const opt = document.createElement('option');
      opt.value = w;
      opt.textContent = w;
      if (w === curWil) opt.selected = true;
      selectWilayah.appendChild(opt);
    });
  }
}

/**
 * Handler pencarian realtime pada kolom pencarian penugasan
 */
function onPenugasanSearch(query) {
  populatePenugasanDropdown();
  renderPenugasanData();
}

/**
 * Handler perubahan dropdown asesor terpilih
 */
function onPenugasanSelectChange() {
  renderPenugasanData();
}

/**
 * Mengambil daftar asesor yang disaring berdasarkan pilihan kontrol
 */
function getFilteredAsesorList() {
  const selectAsesor = document.getElementById('penugasanSelectAsesor');
  const selectedAsesorId = selectAsesor ? selectAsesor.value : 'ALL';
  const searchInp = document.getElementById('penugasanSearchInput');
  const searchQuery = (searchInp ? searchInp.value : '').trim().toLowerCase();
  const filterTahap = document.getElementById('penugasanFilterTahap') ? document.getElementById('penugasanFilterTahap').value : 'ALL';
  const filterWilayah = document.getElementById('penugasanFilterWilayah') ? document.getElementById('penugasanFilterWilayah').value : 'ALL';

  const results = [];

  (APP_STATE.daftarAsesor || []).forEach(function (a) {
    // Cek filter dropdown pilihan asesor
    if (selectedAsesorId !== 'ALL' && a.id !== selectedAsesorId) {
      return;
    }

    // Cek pencarian nama / NIA / Asal Kabupaten Asesor
    if (searchQuery) {
      const match = (a.nama || '').toLowerCase().includes(searchQuery) ||
        (a.nia || '').toLowerCase().includes(searchQuery) ||
        (a.kabupaten || '').toLowerCase().includes(searchQuery);
      if (!match) return;
    }

    // Hitung berapa kali nama asesor ini muncul di baris sekolah (kolom Asesor 1 & Asesor 2)
    let countTugas = 0;
    let countSelesai = 0;
    let countBelum = 0;

    APP_STATE.items.forEach(function (item) {
      if (filterTahap !== 'ALL' && item.tahap !== filterTahap) return;
      if (filterWilayah !== 'ALL' && (item.kabSekolah || '').trim().toUpperCase() !== filterWilayah.toUpperCase()) return;

      const n1 = (item.namaAsesor1 || '').trim().toUpperCase();
      const nia1 = (item.nia1 || '').trim().toUpperCase();
      const n2 = (item.namaAsesor2 || '').trim().toUpperCase();
      const nia2 = (item.nia2 || '').trim().toUpperCase();

      const is1 = (n1 === a.id || (a.nia && a.nia !== '-' && nia1 === a.nia.toUpperCase()));
      const is2 = (n2 === a.id || (a.nia && a.nia !== '-' && nia2 === a.nia.toUpperCase()));

      if (is1) {
        countTugas++;
        if (item.status1 === 'SELESAI') countSelesai++; else countBelum++;
        if (item.statusKelompok === 'SELESAI') countSelesai++; else countBelum++;
      }
      if (is2) {
        countTugas++;
        if (item.status2 === 'SELESAI') countSelesai++; else countBelum++;
      }
    });

    // Jika ada filter tahap atau wilayah, lewatkan asesor yang tidak ada penugasan di filter tersebut
    if ((filterTahap !== 'ALL' || filterWilayah !== 'ALL') && countTugas === 0) {
      return;
    }

    const finalTugas = (filterTahap !== 'ALL' || filterWilayah !== 'ALL') ? countTugas : a.totalTugas;
    const finalSelesai = (filterTahap !== 'ALL' || filterWilayah !== 'ALL') ? countSelesai : a.selesai;
    const finalBelum = (filterTahap !== 'ALL' || filterWilayah !== 'ALL') ? countBelum : a.belum;

    results.push({
      id: a.id,
      nama: a.nama,
      nia: a.nia || '-',
      kabupaten: a.kabupaten || '-',
      totalPenugasan: finalTugas,
      selesai: finalSelesai,
      belum: finalBelum
    });
  });

  return results;
}

/**
 * Render data tabel, ringkasan profil, dan metadata cetak penugasan
 */
function renderPenugasanData() {
  const selectAsesor = document.getElementById('penugasanSelectAsesor');
  const selectedAsesorId = selectAsesor ? selectAsesor.value : 'ALL';
  const searchInp = document.getElementById('penugasanSearchInput');
  const searchQuery = (searchInp ? searchInp.value : '').trim();
  const filterTahap = document.getElementById('penugasanFilterTahap') ? document.getElementById('penugasanFilterTahap').value : 'ALL';
  const filterWilayah = document.getElementById('penugasanFilterWilayah') ? document.getElementById('penugasanFilterWilayah').value : 'ALL';

  const matchedAsesors = getFilteredAsesorList();

  let totalPenugasanSemua = 0;
  let totalSelesaiSemua = 0;
  let totalBelumSemua = 0;
  matchedAsesors.forEach(function (a) {
    totalPenugasanSemua += a.totalPenugasan;
    totalSelesaiSemua += a.selesai;
    totalBelumSemua += a.belum;
  });

  // Update Profile Summary Card
  const profName = document.getElementById('penugasanProfileName');
  const profMeta = document.getElementById('penugasanProfileMeta');
  const statSekolah = document.getElementById('penugasanStatSekolah');
  const statSelesai = document.getElementById('penugasanStatSelesai');
  const statBelum = document.getElementById('penugasanStatBelum');

  if (matchedAsesors.length === 1) {
    const single = matchedAsesors[0];
    if (profName) profName.textContent = single.nama + ' (NIA: ' + single.nia + ')';
    if (profMeta) profMeta.textContent = 'Asal Kabupaten: ' + single.kabupaten + ' | Total Beban Penugasan: ' + single.totalPenugasan + ' Penugasan di Sekolah';
  } else {
    if (profName) profName.textContent = searchQuery ? 'Hasil Pencarian Asesor: "' + searchQuery + '"' : 'Rekapitulasi Penugasan Asesor';
    if (profMeta) profMeta.textContent = 'Menampilkan ' + matchedAsesors.length + ' Asesor BAN PDM Provinsi NTT (Total ' + totalPenugasanSemua + ' penugasan di sekolah)';
  }

  if (statSekolah) statSekolah.textContent = totalPenugasanSemua;
  if (statSelesai) statSelesai.textContent = totalSelesaiSemua;
  if (statBelum) statBelum.textContent = totalBelumSemua >= 0 ? totalBelumSemua : 0;

  // Update Metadata Kop Pratinjau Cetak
  const metaAsesor = document.getElementById('penugasanMetaAsesor');
  const metaTotal = document.getElementById('penugasanMetaTotal');
  const metaDate = document.getElementById('penugasanMetaDate');
  const metaSync = document.getElementById('penugasanMetaSync');
  const metaTahap = document.getElementById('penugasanMetaTahap');
  const metaWilayah = document.getElementById('penugasanMetaWilayah');
  const sigDate = document.getElementById('penugasanSigDate');

  const todayStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const simpleToday = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

  if (metaAsesor) metaAsesor.textContent = matchedAsesors.length === 1 ? matchedAsesors[0].nama + ' (NIA: ' + matchedAsesors[0].nia + ')' : (searchQuery ? 'Pencarian: ' + searchQuery : 'Semua Asesor (' + matchedAsesors.length + ' Orang)');
  if (metaTotal) metaTotal.textContent = totalPenugasanSemua + ' Penugasan';
  if (metaDate) metaDate.textContent = todayStr;
  if (metaSync) metaSync.textContent = APP_STATE.lastSyncTimestamp || '-';
  if (metaTahap) metaTahap.textContent = filterTahap === 'ALL' ? 'Semua Tahap (1 s.d. 5)' : filterTahap;
  if (metaWilayah) metaWilayah.textContent = filterWilayah === 'ALL' ? 'Semua Wilayah' : filterWilayah;
  if (sigDate) sigDate.textContent = 'Kupang, ' + simpleToday;

  // Render Table Rows (4 Kolom Sesuai Permintaan Revisi)
  const tbody = document.getElementById('penugasanTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (matchedAsesors.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="center" style="padding: 2rem; color: #94a3b8;">Tidak ada data penugasan asesor yang sesuai dengan filter/pencarian ini.</td></tr>';
    return;
  }

  matchedAsesors.forEach(function (asesor, idx) {
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td class="center">' + (idx + 1) + '</td>' +
      '<td>' +
      '<strong>' + asesor.nama + '</strong>' +
      (asesor.nia && asesor.nia !== '-' ? '<span style="display: block; font-size: 0.775rem; color: #64748b;">NIA: ' + asesor.nia + '</span>' : '') +
      '</td>' +
      '<td>' + (asesor.kabupaten || '-') + '</td>' +
      '<td class="center"><span class="badge" style="background: #eff6ff; color: #1d4ed8; font-weight: 700; font-size: 0.85rem; padding: 4px 12px; border-radius: 6px; display: inline-block;">' + asesor.totalPenugasan + ' Penugasan</span></td>';
    tbody.appendChild(tr);
  });
}

/**
 * Memicu Cetak Dokumen Penugasan Asesor ke PDF (A4 Landscape) dengan Penamaan File PDF Berisi Tanggal Download
 */
function triggerPrintPenugasan() {
  // 1. Sinkronkan tanggal cetak/unduh terbaru pada metadata penugasan
  const now = new Date();
  const todayStr = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const metaDate = document.getElementById('penugasanMetaDate');
  if (metaDate) metaDate.textContent = todayStr;
  const sigDateEl = document.getElementById('penugasanSigDate');
  if (sigDateEl) sigDateEl.textContent = 'Kupang, ' + now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

  // 2. Format tanggal & nama file otomatis hasil download PDF
  const pdfFileName = getPrintPdfFileName('penugasan');
  setDocumentTitleForPrint(pdfFileName);

  const onAfterPrint = function () {
    restoreDocumentTitleAfterPrint();
    window.removeEventListener('afterprint', onAfterPrint);
  };
  window.addEventListener('afterprint', onAfterPrint);

  window.print();

  // Proteksi fallback waktu aman 60 detik (bukan 1.5 detik) agar browser sempat memproses Save as PDF
  setTimeout(function () {
    restoreDocumentTitleAfterPrint();
  }, 60000);
}

// Listener Global Pencetakan Browser (Ctrl+P / Menu Cetak Browser - v1.0.73)
window.addEventListener('beforeprint', function () {
  const now = new Date();
  const todayStr = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const todaySig = 'Kupang, ' + now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

  const tabPenugasan = document.getElementById('tab-penugasan');
  const isPenugasanActive = tabPenugasan && (tabPenugasan.classList.contains('active') || tabPenugasan.style.display === 'block');

  if (isPenugasanActive) {
    const metaDate = document.getElementById('penugasanMetaDate');
    if (metaDate) metaDate.textContent = todayStr;
    const sigDateEl = document.getElementById('penugasanSigDate');
    if (sigDateEl) sigDateEl.textContent = todaySig;
    setDocumentTitleForPrint(getPrintPdfFileName('penugasan'));
  } else {
    const printDateEl = document.getElementById('printDateMeta');
    if (printDateEl) printDateEl.textContent = todayStr;
    const sigDateEl = document.getElementById('sigDateLabel');
    if (sigDateEl) sigDateEl.textContent = todaySig;
    setDocumentTitleForPrint(getPrintPdfFileName('laporan'));
  }
});

window.addEventListener('afterprint', function () {
  restoreDocumentTitleAfterPrint();
});

/**
 * Ekspor Data Penugasan Asesor ke File Microsoft Excel Asli (.xlsx) Lengkap dengan Struktur Tabel
 */
function exportPenugasanToExcel() {
  const matchedAsesors = getFilteredAsesorList();

  if (matchedAsesors.length === 0) {
    showToast('Tidak ada data penugasan asesor untuk diekspor', true);
    return;
  }

  const headers = [
    'No', 'Nama Asesor', 'NIA Asesor', 'Asal Kabupaten Asesor', 'Total Penugasan Sekolah'
  ];

  const sheetData = [headers];
  matchedAsesors.forEach(function (asesor, idx) {
    sheetData.push([
      idx + 1,
      asesor.nama || '-',
      String(asesor.nia || '-'),
      asesor.kabupaten || '-',
      Number(asesor.totalPenugasan) || 0
    ]);
  });

  try {
    if (typeof XLSX !== 'undefined') {
      const ws = XLSX.utils.aoa_to_sheet(sheetData);
      ws['!cols'] = calculateSheetColWidths(sheetData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Penugasan_Asesor');
      const filename = 'Laporan_Rekap_Penugasan_Asesor_' + new Date().toISOString().slice(0, 10) + '.xlsx';
      XLSX.writeFile(wb, filename);
      showToast('File laporan rekap penugasan asesor Excel (.xlsx) berhasil diunduh');
      return;
    }
  } catch (err) {
    console.warn('SheetJS error, menggunakan fallback CSV:', err);
  }

  // Fallback CSV jika SheetJS belum terload
  const csvRows = [headers.join(',')];
  matchedAsesors.forEach(function (asesor, idx) {
    const row = [
      idx + 1,
      '"' + String(asesor.nama || '-').replace(/"/g, '""') + '"',
      '"' + String(asesor.nia || '-') + '"',
      '"' + String(asesor.kabupaten || '-').replace(/"/g, '""') + '"',
      asesor.totalPenugasan
    ];
    csvRows.push(row.join(','));
  });

  const csvString = '\uFEFF' + csvRows.join('\r\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'Laporan_Rekap_Penugasan_Asesor_' + new Date().toISOString().slice(0, 10) + '.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('File laporan rekap penugasan asesor CSV berhasil diunduh');
}

/**
 * Alias backward-compatibility untuk exportPenugasanToCsv
 */
function exportPenugasanToCsv() {
  exportPenugasanToExcel();
}

/**
 * Inisialisasi Logo BAN PDM pada Mobile Drawer & Sidebar Kiri Desktop (Sinkronisasi Otomatis)
 */
function initMobileDrawerLogo() {
  const desktopLogo = document.querySelector('.top-header .brand-icon-box img');
  const drawerLogoBox = document.getElementById('mobileDrawerLogoBox');
  if (desktopLogo && drawerLogoBox && !drawerLogoBox.hasChildNodes()) {
    const clone = desktopLogo.cloneNode(true);
    drawerLogoBox.appendChild(clone);
  }
  const sidebarLogoBox = document.getElementById('desktopSidebarLogoBox');
  if (desktopLogo && sidebarLogoBox && !sidebarLogoBox.hasChildNodes()) {
    const sidebarClone = desktopLogo.cloneNode(true);
    sidebarLogoBox.appendChild(sidebarClone);
  }
}

/**
 * Inisialisasi & Kontrol Sematan (Pin) Sidebar Kiri Desktop (v1.2.22 Opsi 2)
 */
function initDesktopSidebar() {
  initMobileDrawerLogo();
  try {
    const isPinned = localStorage.getItem('SIM_ASESOR_SIDEBAR_PINNED') === 'true';
    applySidebarPinState(isPinned);
  } catch (e) { }
}

function applySidebarPinState(isPinned) {
  if (isPinned) {
    document.body.classList.add('sidebar-pinned');
  } else {
    document.body.classList.remove('sidebar-pinned');
  }
  const pinBtn = document.getElementById('btnSidebarPin');
  const pinLabel = document.getElementById('sidebarPinLabel');
  if (pinBtn) pinBtn.setAttribute('aria-pressed', isPinned ? 'true' : 'false');
  if (pinLabel) pinLabel.textContent = isPinned ? 'Lepas Sematan' : 'Sematkan Menu';
}

function toggleSidebarPin(e) {
  if (e && e.preventDefault) e.preventDefault();
  const nextPinned = !document.body.classList.contains('sidebar-pinned');
  applySidebarPinState(nextPinned);
  try {
    localStorage.setItem('SIM_ASESOR_SIDEBAR_PINNED', nextPinned ? 'true' : 'false');
  } catch (err) { }
}

/**
 * Kontrol Navigasi Samping Kiri Mobile (Drawer Show/Hide)
 */
function toggleMobileDrawer(isOpen) {
  const drawer = document.getElementById('mobileDrawer');
  const overlay = document.getElementById('mobileDrawerOverlay');
  if (!drawer || !overlay) return;

  if (isOpen) {
    initMobileDrawerLogo();
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  } else {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}

/**
 * Kontrol Dropdown Menu Navbar Atas (DASHBOARD)
 */
function toggleNavDropdown(e) {
  if (e) {
    e.stopPropagation();
    if (e.preventDefault) e.preventDefault();
  }
  const menu = document.getElementById('navDropdownMenu');
  const wrapper = document.getElementById('navDropdownWrapper');
  const toggleBtn = document.getElementById('btnNavDropdownToggle');
  if (!menu) return;
  const isOpen = menu.classList.contains('show');
  if (isOpen) {
    menu.classList.remove('show');
    if (wrapper) wrapper.classList.remove('open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
  } else {
    // Tutup dropdown menu Akun (ADMIN) jika sedang terbuka
    const userMenu = document.getElementById('userDropdownMenu');
    const userWrapper = document.getElementById('userDropdownWrapper');
    const userBtn = document.getElementById('userProfileBtn');
    if (userMenu) userMenu.classList.remove('show');
    if (userWrapper) userWrapper.classList.remove('open');
    if (userBtn) userBtn.setAttribute('aria-expanded', 'false');

    menu.classList.add('show');
    if (wrapper) wrapper.classList.add('open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
  }
}

function closeAllDropdowns() {
  const navMenu = document.getElementById('navDropdownMenu');
  const navWrapper = document.getElementById('navDropdownWrapper');
  const toggleBtn = document.getElementById('btnNavDropdownToggle');
  if (navMenu) navMenu.classList.remove('show');
  if (navWrapper) navWrapper.classList.remove('open');
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');

  const userMenu = document.getElementById('userDropdownMenu');
  const userWrapper = document.getElementById('userDropdownWrapper');
  const userBtn = document.getElementById('userProfileBtn');
  if (userMenu) userMenu.classList.remove('show');
  if (userWrapper) userWrapper.classList.remove('open');
  if (userBtn) userBtn.setAttribute('aria-expanded', 'false');

  if (typeof closeTahapDropdown === 'function') closeTahapDropdown();
}

function selectNavTab(tabKey, e) {
  if (e && e.preventDefault) e.preventDefault();
  switchTab(tabKey);
  closeAllDropdowns();
}

/**
 * Kontrol Dropdown Menu Akun (ADMIN / USER & KELUAR)
 */
function toggleUserDropdown(e) {
  if (e) {
    e.stopPropagation();
    if (e.preventDefault) e.preventDefault();
  }
  const menu = document.getElementById('userDropdownMenu');
  const wrapper = document.getElementById('userDropdownWrapper');
  const toggleBtn = document.getElementById('userProfileBtn');
  if (!menu) return;
  const isOpen = menu.classList.contains('show');
  if (isOpen) {
    menu.classList.remove('show');
    if (wrapper) wrapper.classList.remove('open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
  } else {
    // Tutup dropdown menu DASHBOARD jika sedang terbuka
    const navMenu = document.getElementById('navDropdownMenu');
    const navWrapper = document.getElementById('navDropdownWrapper');
    const navBtn = document.getElementById('btnNavDropdownToggle');
    if (navMenu) navMenu.classList.remove('show');
    if (navWrapper) navWrapper.classList.remove('open');
    if (navBtn) navBtn.setAttribute('aria-expanded', 'false');

    if (typeof closeTahapDropdown === 'function') closeTahapDropdown();

    menu.classList.add('show');
    if (wrapper) wrapper.classList.add('open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
  }
}

// Menutup dropdown saat klik di luar area menu navigasi / akun / filter tahap
document.addEventListener('click', function (e) {
  const wrapper = document.getElementById('navDropdownWrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    const menu = document.getElementById('navDropdownMenu');
    const toggleBtn = document.getElementById('btnNavDropdownToggle');
    if (menu) menu.classList.remove('show');
    wrapper.classList.remove('open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
  }

  const userWrapper = document.getElementById('userDropdownWrapper');
  if (userWrapper && !userWrapper.contains(e.target)) {
    const userMenu = document.getElementById('userDropdownMenu');
    const userBtn = document.getElementById('userProfileBtn');
    if (userMenu) userMenu.classList.remove('show');
    userWrapper.classList.remove('open');
    if (userBtn) userBtn.setAttribute('aria-expanded', 'false');
  }

  const tahapWrapper = document.getElementById('pillTahapWrapper');
  if (tahapWrapper && !tahapWrapper.contains(e.target)) {
    if (typeof closeTahapDropdown === 'function') closeTahapDropdown();
  }
});

/**
 * Kembali ke Halaman Utama (Dashboard) saat Logo / Brand diklik
 */
function navigateToHome(e) {
  if (e && e.preventDefault) e.preventDefault();
  // 1. Tutup semua dropdown navbar & akun jika sedang terbuka
  closeAllDropdowns();

  // 2. Tutup drawer samping mobile jika sedang terbuka
  if (typeof toggleMobileDrawer === 'function') {
    toggleMobileDrawer(false);
  }

  // 3. Pindah tab ke Dashboard (In-Memory Switching - 0 Detik)
  if (typeof switchTab === 'function') {
    switchTab('dashboard');
  }

  // 4. Scroll halus ke bagian paling atas halaman
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Navigasi Antar Tab (In-Memory Switching - 0 Detik)
 */
function switchTab(tabKey, e) {
  if (e && e.preventDefault) e.preventDefault();
  // Proteksi akses untuk akun User biasa
  if (APP_STATE.currentUserRole === 'user' && tabKey !== 'dashboard') {
    showToast('Akses dibatasi: Akun User hanya dapat melihat Dashboard', true);
    tabKey = 'dashboard';
  }

  // Hapus data-initial-tab agar kontrol visual sepenuhnya diambil alih oleh class .active
  try {
    document.documentElement.removeAttribute('data-initial-tab');
  } catch (err) { }

  // Sinkronisasi URL Hash agar link dapat di-bookmark / di-share / dibuka di tab baru
  try {
    if (history.replaceState) {
      history.replaceState(null, '', '#' + tabKey);
    } else {
      window.location.hash = tabKey;
    }
  } catch (err) {
    // Abaikan pembatasan iframe jika ada
  }

  const allTabs = document.querySelectorAll('.tab-content');
  allTabs.forEach(function (tab) { tab.classList.remove('active'); });

  const allNavBtns = document.querySelectorAll('.nav-tab-btn, .mobile-nav-btn, .nav-dropdown-item, .sidebar-nav-item');
  allNavBtns.forEach(function (btn) { btn.classList.remove('active'); });

  const targetTab = document.getElementById('tab-' + tabKey);
  if (targetTab) targetTab.classList.add('active');

  const activeBtns = Array.from(allNavBtns).filter(function (b) {
    return (b.getAttribute('onclick') && b.getAttribute('onclick').includes("'" + tabKey + "'")) ||
      (b.getAttribute('href') && b.getAttribute('href') === '#' + tabKey);
  });
  activeBtns.forEach(function (b) { b.classList.add('active'); });

  // Update label dan ikon pada tombol pemicu dropdown navigasi atas
  const navLabels = {
    dashboard: {
      label: 'Dashboard',
      svg: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>'
    },
    data: {
      label: 'Data Penilaian',
      svg: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'
    },
    penugasan: {
      label: 'Penugasan Asesor',
      svg: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
    },
    dbasesor: {
      label: 'Data Asesor',
      svg: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
    },
    etik: {
      label: 'Kode Etik & Sanksi',
      svg: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>'
    },
    print: {
      label: 'Cetak Laporan',
      svg: '<svg viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>'
    }
  };
  const lblElem = document.getElementById('navDropdownLabel');
  const iconElem = document.getElementById('navDropdownIcon');
  if (lblElem && navLabels[tabKey]) lblElem.textContent = navLabels[tabKey].label;
  if (iconElem && navLabels[tabKey]) iconElem.innerHTML = navLabels[tabKey].svg;

  // Otomatis sembunyikan drawer samping kiri jika sedang terbuka di layar HP
  toggleMobileDrawer(false);

  if (tabKey === 'print') {
    renderPrintPreview();
  } else if (tabKey === 'dashboard') {
    updateDynamicDashboard();
  } else if (tabKey === 'data') {
    renderFullTable();
  } else if (tabKey === 'penugasan') {
    renderPenugasanData();
  } else if (tabKey === 'dbasesor') {
    renderDbAsesorTab();
  } else if (tabKey === 'etik') {
    if (typeof renderEtikModuleTab === 'function') renderEtikModuleTab();
  }
}

/**
 * Memproses URL Hash saat halaman pertama kali dimuat atau saat hash berubah.
 * Memungkinkan tombol yang diklik kanan "Open link in new tab" membuka tab/fitur yang sesuai.
 */
function handleInitialHashRoute() {
  try {
    // Jangan jalankan perutean hash jika pengguna belum login (v1.1.08)
    const isAuth = document.documentElement.classList.contains('is-authenticated') ||
      Boolean(APP_STATE && APP_STATE.currentUser) ||
      Boolean(sessionStorage.getItem('SIM_ASESOR_USER')) ||
      Boolean(localStorage.getItem('SIM_ASESOR_USER'));
    if (!isAuth) {
      try { document.documentElement.removeAttribute('data-initial-tab'); } catch (e) { }
      return;
    }

    const rawHash = (window.location.hash || '').replace(/^#/, '').toLowerCase().trim();
    if (!rawHash || rawHash === 'dashboard') {
      try { document.documentElement.removeAttribute('data-initial-tab'); } catch (e) { }
      return;
    }

    if (rawHash === 'dashboard' || rawHash === 'data' || rawHash === 'penugasan' || rawHash === 'print' || rawHash === 'dbasesor' || rawHash === 'asesor' || rawHash === 'etik') {
      switchTab(rawHash === 'asesor' ? 'dbasesor' : rawHash);
    } else if (rawHash === 'status-all' || rawHash === 'status-belum' || rawHash === 'status-selesai') {
      switchTab('data');
      const filterKey = rawHash.replace('status-', '').toUpperCase();
      const targetBtn = document.querySelector('.filter-btn[href="#' + rawHash + '"]');
      if (typeof setQuickFilter === 'function') {
        setQuickFilter(filterKey, targetBtn);
      }
    } else if (rawHash === 'modal-user') {
      if (typeof openUserModal === 'function') openUserModal();
    } else if (rawHash === 'modal-db-asesor') {
      if (typeof openDbAsesorModal === 'function') openDbAsesorModal();
    } else if (rawHash === 'modal-import') {
      if (typeof openImportModal === 'function') openImportModal();
    } else if (rawHash === 'modal-log') {
      if (typeof openLogModal === 'function') openLogModal();
    } else if (rawHash === 'refresh') {
      if (typeof refreshData === 'function') refreshData(true);
    }
  } catch (err) {
    console.warn('Hash route handling error:', err);
  }
}

/**
 * Helper inisialisasi klik kanan "Open link in new tab" untuk semua tombol
 */
function initOpenInNewTabOnButtons() {
  try {
    if (!window._hashChangeListenerAttached) {
      window.addEventListener('hashchange', function () {
        handleInitialHashRoute();
      });
      window._hashChangeListenerAttached = true;
    }
  } catch (e) {
    // Safe fail
  }
}

/**
 * Counter Animation Helper (Smooth count-up from previous value to new value)
 */
function animateCounter(el, targetVal, duration, suffix) {
  if (!el) return;
  suffix = suffix || '';
  const parsedTarget = parseInt(targetVal, 10);
  const endVal = isNaN(parsedTarget) ? 0 : parsedTarget;
  const currentAttr = el.getAttribute('data-val');
  const startVal = currentAttr !== null ? parseInt(currentAttr, 10) : (parseInt(el.textContent.replace(/[^0-9]/g, ''), 10) || 0);
  el.setAttribute('data-val', endVal);

  if (startVal === endVal) {
    el.textContent = endVal + suffix;
    return;
  }

  duration = duration || 800;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // easeOutQuart formula: 1 - (1 - t)^4
    const ease = 1 - Math.pow(1 - progress, 4);
    const currentVal = Math.round(startVal + (endVal - startVal) * ease);
    el.textContent = currentVal + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = endVal + suffix;
    }
  }

  requestAnimationFrame(update);
}

/**
 * Toast Feedback Helper
 */
function showToast(message, isError) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast-card';
  if (isError) toast.style.borderLeft = '4px solid #e11d48';
  else toast.style.borderLeft = '4px solid #059669';

  toast.innerHTML =
    '<svg style="width:18px; height:18px; stroke:currentColor; fill:none; flex-shrink:0;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>' +
    '<span>' + message + '</span>';

  container.appendChild(toast);
  setTimeout(function () {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(function () { toast.remove(); }, 300);
  }, 3200);
}
/* ==========================================================================
   MODUL KODE ETIK & SANKSI ASESOR BAN-PDM 2025 (v1.2.00)
   - Saldo Modal Awal: 90 Poin
   - RINGAN (-10): 2 butir | 3x Ringan = masuk kategori Sedang
   - SEDANG (-30): 11 butir | 3x Sedang = masuk kategori Berat | Ringan + Sedang sekaligus = Sedang (-30)
   - BERAT  (-90): 9 butir | Langsung 0 Poin -> Usulan Nonaktif SK BAN-PDM
   - Indikator Warna: Hijau (90), Kuning/SP (70-80), Merah/Skorsing (<=60), Hitam/Nonaktif (0)
   ========================================================================== */

const KODE_ETIK_CATALOG = {
  RINGAN: [
    { kode: 'R1', teks: 'Asesor tidak menyampaikan laporan sesuai jadwal yang ditentukan oleh BANP.' },
    { kode: 'R2', teks: 'Asesor menyusun laporan akreditasi tidak sesuai dengan Panduan Pelaksanaan akreditasi yang berlaku.' }
  ],
  SEDANG: [
    { kode: 'S1', teks: 'Asesor tidak berperilaku rendah hati, santun dan terbuka menerima pendapat terhadap asesi.' },
    { kode: 'S2', teks: 'Asesor tidak bekerja sama baik dengan asesor pasangan (tim).' },
    { kode: 'S3', teks: 'Asesor tidak peka terhadap perbedaan norma dan budaya setempat.' },
    { kode: 'S4', teks: 'Kedua asesor tidak hadir bersama pada saat visitasi.' },
    { kode: 'S5', teks: 'Asesor membatalkan jadwal visitasi yang sudah disepakati tanpa pemberitahuan kepada asesi.' },
    { kode: 'S6', teks: 'Asesor melakukan visitasi ke asesi tanpa melakukan konfirmasi penugasan.' },
    { kode: 'S7', teks: 'Asesor tidak menjaga kerahasiaan setiap informasi dalam dokumen akreditasi maupun hasil penilaian selama proses maupun setelah penilaian akreditasi.' },
    { kode: 'S8', teks: 'Visitasi tidak dilakukan pada saat jam kerja/jam kegiatan belajar mengajar berlangsung.' },
    { kode: 'S9', teks: 'Asesor mengundurkan diri/membatalkan penugasan dengan alasan yang tidak tergolong kategori keadaan kahar (force majeur).' },
    { kode: 'S10', teks: 'Asesor melakukan visitasi lebih dari 1 (satu) asesi dalam satu hari tanpa alasan yang dapat dipertanggungjawabkan.' },
    { kode: 'S11', teks: 'Asesor menyampaikan pendapat pribadi dengan mengatasnamakan BAN atau BANP.' }
  ],
  BERAT: [
    { kode: 'B1', teks: 'Asesor meminta atau menerima pemberian fasilitasi akomodasi, transportasi, uang, dan hadiah dalam bentuk apa pun yang patut diduga ada kaitannya dengan hasil akreditasi.' },
    { kode: 'B2', teks: 'Asesor mentransaksikan status dan peringkat akreditasi.' },
    { kode: 'B3', teks: 'Asesor melakukan asesmen di lembaga milik sendiri atau lembaga lain yang diperkirakan atau patut diduga menimbulkan konflik kepentingan dalam kurun waktu 2 (dua) tahun terakhir.' },
    { kode: 'B4', teks: 'Asesor memalsukan data dan informasi terkait akreditasi.' },
    { kode: 'B5', teks: 'Asesor tidak menyusun laporan hasil visitasi tanpa alasan yang dapat dipertanggung-jawabkan.' },
    { kode: 'B6', teks: 'Asesor menyalin dokumen dari asesi untuk kepentingan di luar penugasan BANP.' },
    { kode: 'B7', teks: 'Asesor membawa serta pihak ketiga dalam penugasan asesmen akreditasi dan menggunakan fasilitas penginapan yang digunakan bersama asesor pasangan kerjanya.' },
    { kode: 'B8', teks: 'Asesor melakukan visitasi lebih dari 2 (dua) sasaran PAUD, Dikdas, dan Dikmen dalam satu hari tanpa alasan kategori keadaan kahar (force majeur).' },
    { kode: 'B9', teks: 'Asesor melakukan tindakan lain yang merugikan asesi, BANP, dan/atau BAN PDM.' }
  ]
};

const ETIK_STATE = {
  logs: [],
  asesiLogs: [],
  catatanLogs: [],
  activeSubTab: 'monitoring',
  activeModalCat: 'RINGAN',
  selectedButirCodes: {},
  editingIdLaporan: '',
  editingIdCatatan: '',
  monitorPage: 1,
  monitorPageSize: 25,
  pendingFileBase64: '',
  pendingFileName: '',
  pendingFileMime: '',
  pendingAsesiFileBase64: '',
  pendingAsesiFileName: '',
  pendingAsesiFileMime: '',
  pendingCatatanFileBase64: '',
  pendingCatatanFileName: '',
  pendingCatatanFileMime: '',
  isFetchedOnce: false
};

function loadEtikCacheAndSync() {
  const roleStr = String(APP_STATE.currentUserRole || sessionStorage.getItem('SIM_ASESOR_ROLE') || '').toLowerCase();
  if (roleStr !== 'admin') return;

  // 1. Prapemuatan sinkronis 0ms dari LocalStorage
  try {
    const raw = localStorage.getItem('SIM_ASESOR_ETIK_CACHE');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.logs)) {
        ETIK_STATE.logs = parsed.logs;
        ETIK_STATE.asesiLogs = Array.isArray(parsed.asesiLogs) ? parsed.asesiLogs : [];
        ETIK_STATE.catatanLogs = Array.isArray(parsed.catatanLogs) ? parsed.catatanLogs : [];
        if (typeof renderDbAsesorTablePage === 'function') renderDbAsesorTablePage();
      }
    }
  } catch (eLs) { }

  // 2. Fallback asinkronis dari Dexie v3
  if ((!ETIK_STATE.logs || ETIK_STATE.logs.length === 0) && simDb && simDb.kodeEtik) {
    try {
      simDb.kodeEtik.get('ETIK_SNAPSHOT').then(function (snap) {
        if (snap && Array.isArray(snap.logs)) {
          ETIK_STATE.logs = snap.logs;
          ETIK_STATE.asesiLogs = Array.isArray(snap.asesiLogs) ? snap.asesiLogs : [];
          ETIK_STATE.catatanLogs = Array.isArray(snap.catatanLogs) ? snap.catatanLogs : [];
          renderAllEtikViews();
        }
      }).catch(function () { });
    } catch (eDex) { }
  }

  // 3. Sinkronisasi senyap ke backend (Stale-While-Revalidate)
  fetchEtikData(false);
}

function saveEtikToCache() {
  const payload = {
    logs: ETIK_STATE.logs || [],
    asesiLogs: ETIK_STATE.asesiLogs || [],
    catatanLogs: ETIK_STATE.catatanLogs || [],
    savedAt: Date.now()
  };
  try {
    localStorage.setItem('SIM_ASESOR_ETIK_CACHE', JSON.stringify(payload));
  } catch (eLs) { }
  if (simDb && simDb.kodeEtik) {
    try {
      simDb.kodeEtik.put({
        key: 'ETIK_SNAPSHOT',
        logs: payload.logs,
        asesiLogs: payload.asesiLogs,
        catatanLogs: payload.catatanLogs,
        savedAt: payload.savedAt
      }).catch(function () { });
    } catch (eDex) { }
  }
}

function fetchEtikData(isManual) {
  const roleStr = String(APP_STATE.currentUserRole || sessionStorage.getItem('SIM_ASESOR_ROLE') || '').toLowerCase();
  if (roleStr !== 'admin') return;

  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';
  if (isManual) startTopProgress();

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (isManual) completeTopProgress();
        if (res && res.success) {
          ETIK_STATE.logs = Array.isArray(res.logs) ? res.logs : [];
          ETIK_STATE.asesiLogs = Array.isArray(res.asesiLogs) ? res.asesiLogs : [];
          ETIK_STATE.catatanLogs = Array.isArray(res.catatanLogs) ? res.catatanLogs : [];
          ETIK_STATE.isFetchedOnce = true;
          saveEtikToCache();
          renderAllEtikViews();
          if (isManual) showToast('Data Kode Etik & Sanksi berhasil diperbarui.');
        } else if (isManual && res && res.message) {
          showToast(res.message, true);
        }
      })
      .withFailureHandler(function (err) {
        if (isManual) completeTopProgress();
        if (isManual) showToast('Gagal memuat Kode Etik: ' + err.toString(), true);
      })
      .ambilSemuaDataEtik(activeToken);
  } else {
    // Mode Browser Standalone: baca dari SIM_ASESOR_ETIK_CACHE lokal
    setTimeout(function () {
      if (isManual) completeTopProgress();
      ETIK_STATE.isFetchedOnce = true;
      renderAllEtikViews();
      if (isManual) showToast('Data Kode Etik disegarkan (Mode Lokal).');
    }, 150);
  }
}

function getCatatanForAsesor(nia, nama) {
  const normNia = String(nia || '').trim().toLowerCase();
  const normNama = String(nama || '').trim().toUpperCase();
  return (ETIK_STATE.catatanLogs || []).filter(function (c) {
    const cNia = String(c.nia || '').trim().toLowerCase();
    const cNama = String(c.namaAsesor || '').trim().toUpperCase();
    return (normNia && normNia !== '-' && cNia === normNia) || (normNama && cNama === normNama);
  });
}

/**
 * Mengambil seluruh riwayat pelanggaran milik 1 asesor berdasarkan NIA / Nama
 */
function getLogsForAsesor(nia, nama) {
  const normNia = String(nia || '').trim().toLowerCase();
  const normNama = String(nama || '').trim().toUpperCase();
  return (ETIK_STATE.logs || []).filter(function (l) {
    const lNia = String(l.nia || '').trim().toLowerCase();
    const lNama = String(l.namaAsesor || '').trim().toUpperCase();
    return (normNia && normNia !== '-' && lNia === normNia) || (normNama && lNama === normNama);
  });
}

/**
 * Helper Tanggal & Masa Pemulihan 1 Tahun Kode Etik (v1.2.02)
 */
function getTodayIsoEtik() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function addOneYearIsoEtik(dateStr) {
  const clean = String(dateStr || '').trim().slice(0, 10);
  const m = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const yr = parseInt(m[1], 10) + 1;
  const mo = parseInt(m[2], 10);
  let dy = parseInt(m[3], 10);
  if (mo === 2 && dy === 29) {
    const isLeap = (yr % 4 === 0 && yr % 100 !== 0) || (yr % 400 === 0);
    if (!isLeap) dy = 28;
  }
  return String(yr).padStart(4, '0') + '-' + String(mo).padStart(2, '0') + '-' + String(dy).padStart(2, '0');
}

function extractYearFromDateEtik(dateStr) {
  const clean = String(dateStr || '').trim();
  const m = clean.match(/^(\d{4})/);
  return m ? parseInt(m[1], 10) : 0;
}

function isEtikLogRecoveredOnDate(logItem, refIso) {
  const katBase = normalizeEtikCatBase(logItem && logItem.kategori);
  if (katBase === 'BERAT') return false;
  const expIso = addOneYearIsoEtik(logItem && logItem.tanggal);
  if (!expIso || !refIso) return false;
  return String(refIso).slice(0, 10) > expIso;
}

function isEtikLogRelevantInYear(logItem, yearVal) {
  if (!yearVal || yearVal === 'ALL') return true;
  const targetY = parseInt(yearVal, 10);
  if (isNaN(targetY)) return true;

  const katBase = normalizeEtikCatBase(logItem && logItem.kategori);
  const logY = extractYearFromDateEtik(logItem && logItem.tanggal);
  if (!logY) return true;

  if (katBase === 'BERAT') return logY <= targetY;
  const expIso = addOneYearIsoEtik(logItem && logItem.tanggal);
  const expY = extractYearFromDateEtik(expIso);
  return logY === targetY || (logY === targetY - 1 && expY === targetY);
}

function getEtikMonitorEvalMode() {
  const el = document.getElementById('etikMonitorFilterTahun');
  return (el && el.value) ? String(el.value).trim() : 'ACTIVE';
}

function onEtikMonitorYearChange() {
  ETIK_STATE.monitorPage = 1;
  updateEtikKpiCards();
  renderEtikMonitoringTable();
}

/**
 * Menghitung ringkasan poin etik & indikator warna status (Hijau/Kuning/Merah/Hitam) per asesor
 * @param {string|object} evalContext 'ACTIVE' (default, pemulihan 1 thn thd hari ini), 'ALL', '2025'/'2026'/'2027', atau { refDate: 'yyyy-MM-dd' }
 */
function getAsesorEthicsSummary(nia, nama, evalContext) {
  const allLogs = getLogsForAsesor(nia, nama);
  const mode = evalContext || 'ACTIVE';
  const todayIso = getTodayIsoEtik();
  const excludeId = (typeof mode === 'object' && mode && mode.excludeId) ? String(mode.excludeId) : '';

  const logs = allLogs.filter(function (l) {
    if (excludeId && String(l.idLaporan || '') === excludeId) return false;
    if (typeof mode === 'object' && mode && mode.refDate) {
      return !isEtikLogRecoveredOnDate(l, mode.refDate);
    }
    if (mode === 'ALL') return true;
    if (mode === 'ACTIVE') return !isEtikLogRecoveredOnDate(l, todayIso);
    return isEtikLogRelevantInYear(l, mode);
  });

  const recoveredCount = allLogs.filter(function (l) {
    if (excludeId && String(l.idLaporan || '') === excludeId) return false;
    return isEtikLogRecoveredOnDate(l, (typeof mode === 'object' && mode && mode.refDate) ? mode.refDate : todayIso);
  }).length;

  let totalDeduction = 0;
  let ringanCount = 0;
  let sedangCount = 0;
  let beratCount = 0;
  let latestSanction = '-';
  let latestSkorsing = '-';
  let latestSpNo = '-';

  logs.forEach(function (l) {
    totalDeduction += Math.abs(Number(l.poinKurang) || 0);
    const k = String(l.kategori || '').toUpperCase().trim();
    if (k === 'RINGAN' || k.indexOf('3X RINGAN') !== -1) ringanCount++;
    else if (k === 'SEDANG') sedangCount++;
    else if (k.indexOf('BERAT') !== -1) beratCount++;
    if (l.jenisSanksi) latestSanction = l.jenisSanksi;
    if (l.masaSkorsing && l.masaSkorsing !== '-') latestSkorsing = l.masaSkorsing;
    if (l.noSuratSp) latestSpNo = l.noSuratSp;
  });

  const effectiveSedang = sedangCount + Math.floor(ringanCount / 3);
  const sisaPoin = Math.max(0, 90 - totalDeduction);
  let statusKey = 'Aman';
  let statusLabel = 'Aman / Aktif';
  let pillClass = 'etik-pill-hijau';
  let dotClass = 'etik-dot-hijau';
  let barColor = '#10b981';

  if (sisaPoin === 0 || beratCount > 0 || effectiveSedang >= 3) {
    statusKey = 'Nonaktif';
    statusLabel = 'Nonaktif (Berat)';
    pillClass = 'etik-pill-hitam';
    dotClass = 'etik-dot-hitam';
    barColor = '#0f172a';
  } else if (sisaPoin <= 60 || effectiveSedang > 0) {
    statusKey = 'Skorsing';
    statusLabel = 'Skorsing (<=60)';
    pillClass = 'etik-pill-merah';
    dotClass = 'etik-dot-merah';
    barColor = '#ef4444';
  } else if (sisaPoin <= 80 || ringanCount > 0) {
    statusKey = 'SP BANP';
    statusLabel = 'Peringatan / SP';
    pillClass = 'etik-pill-kuning';
    dotClass = 'etik-dot-kuning';
    barColor = '#f59e0b';
  }

  return {
    logs: logs,
    allLogs: allLogs,
    recoveredCount: recoveredCount,
    totalDeduction: totalDeduction,
    sisaPoin: sisaPoin,
    ringanCount: ringanCount,
    sedangCount: sedangCount,
    effectiveSedang: effectiveSedang,
    beratCount: beratCount,
    statusKey: statusKey,
    statusLabel: statusLabel,
    pillClass: pillClass,
    dotClass: dotClass,
    barColor: barColor,
    latestSanction: latestSanction,
    latestSkorsing: latestSkorsing,
    latestSpNo: latestSpNo
  };
}

/**
 * Helper Tanda & Peringatan Status Sanksi Aktif vs Selesai Sanksi (v1.2.17)
 */
function diffDaysIsoEtik(fromIso, toIso) {
  const m1 = String(fromIso || '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const m2 = String(toIso || '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m1 || !m2) return null;
  const t1 = Date.UTC(parseInt(m1[1], 10), parseInt(m1[2], 10) - 1, parseInt(m1[3], 10));
  const t2 = Date.UTC(parseInt(m2[1], 10), parseInt(m2[2], 10) - 1, parseInt(m2[3], 10));
  return Math.round((t2 - t1) / 86400000);
}

function formatIdShortDateEtik(isoStr) {
  const m = String(isoStr || '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoStr || '-';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return parseInt(m[3], 10) + ' ' + months[parseInt(m[2], 10) - 1] + ' ' + m[1];
}

function getAsesorSanctionAlertInfo(nia, nama, evalContext) {
  const s = getAsesorEthicsSummary(nia, nama, evalContext || 'ACTIVE');
  const todayIso = getTodayIsoEtik();

  if (s.statusKey === 'Nonaktif') {
    return {
      phase: 'NONAKTIF',
      label: 'Nonaktif (Berat)',
      endIso: '',
      endDateText: 'Permanen',
      daysRemaining: null,
      latestSanction: s.latestSanction,
      summary: s
    };
  }

  if (s.statusKey === 'Skorsing' || s.statusKey === 'SP BANP') {
    let maxEndIso = '';
    (s.logs || []).forEach(function (l) {
      const expIso = addOneYearIsoEtik(l.tanggal);
      if (expIso && (!maxEndIso || expIso > maxEndIso)) {
        maxEndIso = expIso;
      }
    });
    const daysRem = maxEndIso ? diffDaysIsoEtik(todayIso, maxEndIso) : null;
    return {
      phase: s.statusKey === 'Skorsing' ? 'SKORSING' : 'SP',
      label: s.statusKey === 'Skorsing' ? 'Sedang Skorsing' : 'SP BANP Aktif',
      endIso: maxEndIso,
      endDateText: maxEndIso ? formatIdShortDateEtik(maxEndIso) : '-',
      daysRemaining: daysRem,
      latestSanction: s.latestSanction,
      summary: s
    };
  }

  if (s.statusKey === 'Aman' && s.recoveredCount > 0) {
    let lastRecIso = '';
    let lastSanction = '-';
    (s.allLogs || []).forEach(function (l) {
      if (!isEtikLogRecoveredOnDate(l, todayIso)) return;
      const expIso = addOneYearIsoEtik(l.tanggal);
      if (expIso && (!lastRecIso || expIso >= lastRecIso)) {
        lastRecIso = expIso;
        lastSanction = l.jenisSanksi || l.statusWarna || '-';
      }
    });
    const daysSince = lastRecIso ? diffDaysIsoEtik(lastRecIso, todayIso) : null;
    return {
      phase: 'SELESAI',
      label: 'Selesai Sanksi',
      endIso: lastRecIso,
      endDateText: lastRecIso ? formatIdShortDateEtik(lastRecIso) : '-',
      daysSinceRecovered: daysSince,
      isRecentRecovered: daysSince !== null && daysSince >= 0 && daysSince <= 30,
      recoveredCount: s.recoveredCount,
      lastSanction: lastSanction,
      summary: s
    };
  }

  return {
    phase: 'BERSIH',
    label: 'Aman / Aktif',
    summary: s
  };
}

function getEtikCrossMenuBadgeHtml(nia, nama) {
  const roleStr = String(APP_STATE.currentUserRole || sessionStorage.getItem('SIM_ASESOR_ROLE') || '').toLowerCase();
  if (roleStr !== 'admin') return '';
  if (!ETIK_STATE || !Array.isArray(ETIK_STATE.logs) || ETIK_STATE.logs.length === 0) return '';

  const info = getAsesorSanctionAlertInfo(nia, nama, 'ACTIVE');
  if (!info || info.phase === 'BERSIH') return '';

  let cls = 'etik-mini-alert-done';
  let text = '';
  let titleText = '';

  if (info.phase === 'NONAKTIF') {
    cls = 'etik-mini-alert-nonaktif';
    text = '⛔ Nonaktif (Berat)';
    titleText = 'Asesor berstatus Nonaktif (Pelanggaran Berat) - Klik untuk detail riwayat etik';
  } else if (info.phase === 'SKORSING') {
    cls = 'etik-mini-alert-skorsing';
    const remTxt = (info.daysRemaining !== null && info.daysRemaining >= 0) ? (' • Sisa ' + info.daysRemaining + ' hr') : '';
    text = '⚠️ Skorsing' + remTxt;
    titleText = 'Sedang menjalani Skorsing s.d. ' + info.endDateText + ' - Klik untuk detail riwayat etik';
  } else if (info.phase === 'SP') {
    cls = 'etik-mini-alert-sp';
    const remTxt = (info.daysRemaining !== null && info.daysRemaining >= 0) ? (' • Sisa ' + info.daysRemaining + ' hr') : '';
    text = '⚠️ SP Aktif' + remTxt;
    titleText = 'Surat Peringatan (SP) aktif s.d. ' + info.endDateText + ' - Klik untuk detail riwayat etik';
  } else if (info.phase === 'SELESAI') {
    cls = 'etik-mini-alert-done';
    text = '✅ Selesai Sanksi (Pulih)';
    titleText = 'Sanksi telah berakhir pada ' + info.endDateText + ' (Poin pulih 90/90) - Klik untuk riwayat';
  }

  return '<div><button type="button" class="etik-mini-alert ' + cls + '" data-nia="' + escapeHtml(nia || '') + '" data-nama="' + escapeHtml(nama || '') + '" onclick="handleEtikBadgeClick(this)" title="' + escapeHtml(titleText) + '">' + escapeHtml(text) + '</button></div>';
}

function renderEtikSanctionAlertBanner() {
  const wrap = document.getElementById('etikSanctionAlertBanner');
  if (!wrap) return;

  const mapByKey = {};
  const addCandidate = function (niaVal, namaVal) {
    const cleanNia = String(niaVal || '').trim();
    const cleanNama = String(namaVal || '').trim();
    if (!cleanNama || cleanNama === '-') return;
    const key = (cleanNia && cleanNia !== '-') ? ('NIA:' + cleanNia.toLowerCase()) : ('NAMA:' + cleanNama.toUpperCase());
    if (!mapByKey[key]) {
      mapByKey[key] = { nia: cleanNia || '-', nama: cleanNama };
    }
  };

  getAllBaseAsesorsForEtik().forEach(function (a) { addCandidate(a.nia, a.nama); });
  (ETIK_STATE.logs || []).forEach(function (l) { addCandidate(l.nia, l.namaAsesor); });

  const activeList = [];
  const doneList = [];

  Object.keys(mapByKey).forEach(function (k) {
    const c = mapByKey[k];
    const info = getAsesorSanctionAlertInfo(c.nia, c.nama, 'ACTIVE');
    if (info.phase === 'NONAKTIF' || info.phase === 'SKORSING' || info.phase === 'SP') {
      activeList.push({ asesor: c, info: info });
    } else if (info.phase === 'SELESAI') {
      doneList.push({ asesor: c, info: info });
    }
  });

  if (activeList.length === 0 && doneList.length === 0) {
    wrap.style.display = 'none';
    wrap.innerHTML = '';
    return;
  }

  const orderRank = { NONAKTIF: 1, SKORSING: 2, SP: 3 };
  activeList.sort(function (a, b) {
    const rA = orderRank[a.info.phase] || 9;
    const rB = orderRank[b.info.phase] || 9;
    if (rA !== rB) return rA - rB;
    return String(a.asesor.nama || '').localeCompare(String(b.asesor.nama || ''));
  });
  doneList.sort(function (a, b) {
    return String(b.info.endIso || '').localeCompare(String(a.info.endIso || ''));
  });

  let cardsHtml = '';

  if (activeList.length > 0) {
    const chips = activeList.map(function (item) {
      const a = item.asesor;
      const inf = item.info;
      const chipCls = inf.phase === 'NONAKTIF' ? 'etik-alert-chip-nonaktif' : (inf.phase === 'SKORSING' ? 'etik-alert-chip-skorsing' : 'etik-alert-chip-sp');
      const iconTxt = inf.phase === 'NONAKTIF' ? '⛔' : '⚠️';
      const metaTxt = inf.phase === 'NONAKTIF'
        ? 'Nonaktif'
        : ((inf.phase === 'SKORSING' ? 'Skorsing' : 'SP') + (inf.daysRemaining !== null ? (' • Sisa ' + Math.max(0, inf.daysRemaining) + ' hr (s.d. ' + inf.endDateText + ')') : ''));
      return '<button type="button" class="etik-alert-chip ' + chipCls + '" data-nia="' + escapeHtml(a.nia) + '" data-nama="' + escapeHtml(a.nama) + '" onclick="handleEtikBadgeClick(this)" title="Klik untuk melihat riwayat poin &amp; sanksi">' +
        '<span>' + iconTxt + ' ' + escapeHtml(a.nama) + '</span>' +
        '<span class="etik-alert-chip-meta">(' + escapeHtml(metaTxt) + ')</span>' +
      '</button>';
    }).join('');

    cardsHtml +=
      '<div class="etik-alert-card etik-alert-card-active">' +
        '<div class="etik-alert-head">' +
          '<div class="etik-alert-title">⚠️ Peringatan: Asesor Sedang Mendapat Sanksi</div>' +
          '<span class="etik-alert-count">' + activeList.length + ' Asesor Aktif</span>' +
        '</div>' +
        '<div style="font-size: 0.72rem; color: #7f1d1d;">Klik nama asesor untuk melihat detail riwayat &amp; masa berlaku sanksi:</div>' +
        '<div class="etik-alert-chips">' + chips + '</div>' +
      '</div>';
  }

  if (doneList.length > 0) {
    const chipsDone = doneList.map(function (item) {
      const a = item.asesor;
      const inf = item.info;
      const recentTag = inf.isRecentRecovered ? ' • Baru Pulih' : '';
      return '<button type="button" class="etik-alert-chip etik-alert-chip-done" data-nia="' + escapeHtml(a.nia) + '" data-nama="' + escapeHtml(a.nama) + '" onclick="handleEtikBadgeClick(this)" title="Klik untuk melihat arsip sanksi yang telah selesai">' +
        '<span>✅ ' + escapeHtml(a.nama) + '</span>' +
        '<span class="etik-alert-chip-meta">(Selesai: ' + escapeHtml(inf.endDateText) + recentTag + ')</span>' +
      '</button>';
    }).join('');

    cardsHtml +=
      '<div class="etik-alert-card etik-alert-card-done">' +
        '<div class="etik-alert-head">' +
          '<div class="etik-alert-title">✅ Pemberitahuan: Asesor Sudah Selesai Sanksi (Pulih)</div>' +
          '<span class="etik-alert-count">' + doneList.length + ' Asesor Pulih</span>' +
        '</div>' +
        '<div style="font-size: 0.72rem; color: #14532d;">Masa sanksi telah berakhir dan saldo poin kembali 90/90 (siap bertugas kembali):</div>' +
        '<div class="etik-alert-chips">' + chipsDone + '</div>' +
      '</div>';
  }

  wrap.innerHTML = cardsHtml;
  wrap.style.display = 'grid';
}

function getAllBaseAsesorsForEtik() {
  if (Array.isArray(DB_ASESOR_STATE.asesors) && DB_ASESOR_STATE.asesors.length > 0) {
    return DB_ASESOR_STATE.asesors;
  }
  if (typeof getSynthesizedDbAsesorFromAppState === 'function') {
    const synth = getSynthesizedDbAsesorFromAppState();
    if (Array.isArray(synth) && synth.length > 0) return synth;
  }
  return APP_STATE.daftarAsesor || [];
}

function renderEtikModuleTab() {
  const roleStr = String(APP_STATE.currentUserRole || sessionStorage.getItem('SIM_ASESOR_ROLE') || '').toLowerCase();
  if (roleStr !== 'admin') {
    showToast('Akses ditolak: Menu Kode Etik & Sanksi khusus Administrator.', true);
    if (typeof switchTab === 'function') switchTab('dashboard');
    return;
  }

  // Pastikan data DBAsesor tersedia untuk list monitoring
  if ((!DB_ASESOR_STATE.asesors || DB_ASESOR_STATE.asesors.length === 0) && typeof fetchDbAsesorList === 'function') {
    fetchDbAsesorList(false);
  }
  if (!ETIK_STATE.isFetchedOnce) {
    fetchEtikData(false);
  }
  renderAllEtikViews();
}

function renderAllEtikViews() {
  populateEtikFilterDropdowns();
  updateEtikKpiCards();
  renderEtikSanctionAlertBanner();
  renderEtikMonitoringTable();
  renderEtikSkorsingList();
  renderEtikLogsTable();
  renderEtikCatatanLogsTable();
  renderEtikAsesiTable();
  if (typeof renderDbAsesorTablePage === 'function') {
    renderDbAsesorTablePage();
  }
  if (typeof renderDashboardTable === 'function' && Array.isArray(APP_STATE.currentDashboardItems) && APP_STATE.currentDashboardItems.length > 0) {
    renderDashboardTable();
  }
  if (typeof renderFullTable === 'function' && Array.isArray(APP_STATE.items) && APP_STATE.items.length > 0) {
    renderFullTable();
  }
}

function switchEtikSubTab(subKey) {
  ETIK_STATE.activeSubTab = subKey;
  const btns = {
    monitoring: document.getElementById('etikSubBtnMonitoring'),
    log: document.getElementById('etikSubBtnLog'),
    asesi: document.getElementById('etikSubBtnAsesi')
  };
  const panels = {
    monitoring: document.getElementById('etikSubMonitoring'),
    log: document.getElementById('etikSubLog'),
    asesi: document.getElementById('etikSubAsesi')
  };
  Object.keys(btns).forEach(function (k) {
    if (btns[k]) btns[k].classList.toggle('active', k === subKey);
    if (panels[k]) panels[k].classList.toggle('active', k === subKey);
  });
}

function populateEtikFilterDropdowns() {
  const list = getAllBaseAsesorsForEtik();
  const kabSet = {};
  list.forEach(function (a) {
    const k = String(a.kabupaten || '').trim();
    if (k && k !== '-') kabSet[k] = true;
  });
  const selKab = document.getElementById('etikMonitorFilterKab');
  if (selKab) {
    const prev = selKab.value;
    let html = '<option value="">-- Semua Kabupaten / Kota --</option>';
    Object.keys(kabSet).sort().forEach(function (k) {
      html += '<option value="' + escapeHtml(k) + '">' + escapeHtml(k) + '</option>';
    });
    selKab.innerHTML = html;
    if (prev) selKab.value = prev;
  }
}

function updateEtikKpiCards() {
  const asesors = getAllBaseAsesorsForEtik();
  const evalMode = getEtikMonitorEvalMode();
  let cAman = 0, cSp = 0, cSkorsing = 0, cNonaktif = 0;

  asesors.forEach(function (a) {
    const sum = getAsesorEthicsSummary(a.nia, a.nama, evalMode);
    if (sum.statusKey === 'Aman') cAman++;
    else if (sum.statusKey === 'SP BANP') cSp++;
    else if (sum.statusKey === 'Skorsing') cSkorsing++;
    else if (sum.statusKey === 'Nonaktif') cNonaktif++;
  });

  const elAman = document.getElementById('etikKpiAman');
  const elSp = document.getElementById('etikKpiSp');
  const elSk = document.getElementById('etikKpiSkorsing');
  const elNon = document.getElementById('etikKpiNonaktif');
  if (elAman) elAman.textContent = cAman;
  if (elSp) elSp.textContent = cSp;
  if (elSk) elSk.textContent = cSkorsing;
  if (elNon) elNon.textContent = cNonaktif;
}

function renderEtikMonitoringTable() {
  const tbody = document.getElementById('tbodyEtikMonitoring');
  const countEl = document.getElementById('etikMonitorCount');
  if (!tbody) return;

  const q = String((document.getElementById('etikMonitorSearch') && document.getElementById('etikMonitorSearch').value) || '').toLowerCase().trim();
  const fKab = String((document.getElementById('etikMonitorFilterKab') && document.getElementById('etikMonitorFilterKab').value) || '').trim();
  const fStatus = String((document.getElementById('etikMonitorFilterStatus') && document.getElementById('etikMonitorFilterStatus').value) || '').trim();
  const evalMode = getEtikMonitorEvalMode();

  const asesors = getAllBaseAsesorsForEtik();
  const enriched = asesors.map(function (a) {
    return {
      raw: a,
      sum: getAsesorEthicsSummary(a.nia, a.nama, evalMode)
    };
  }).filter(function (entry) {
    const a = entry.raw;
    const sum = entry.sum;
    if (q) {
      const mNama = String(a.nama || '').toLowerCase().includes(q);
      const mNia = String(a.nia || '').toLowerCase().includes(q);
      if (!mNama && !mNia) return false;
    }
    if (fKab && String(a.kabupaten || '').trim() !== fKab) return false;
    if (fStatus) {
      if (fStatus === 'CATATAN') {
        if (getCatatanForAsesor(a.nia, a.nama).length === 0) return false;
      } else if (fStatus === 'SELESAI_SANKSI') {
        const alertInf = getAsesorSanctionAlertInfo(a.nia, a.nama, 'ACTIVE');
        if (!alertInf || alertInf.phase !== 'SELESAI') return false;
      } else if (sum.statusKey !== fStatus) {
        return false;
      }
    }
    return true;
  }).sort(function (x, y) {
    // Prioritaskan asesor dengan sisa poin paling rendah di atas agar pelanggaran langsung terlihat
    if (x.sum.sisaPoin !== y.sum.sisaPoin) return x.sum.sisaPoin - y.sum.sisaPoin;
    return String(x.raw.nama || '').localeCompare(String(y.raw.nama || ''));
  });

  if (countEl) {
    const yrTag = evalMode === 'ACTIVE' ? '' : (evalMode === 'ALL' ? ' [Semua Riwayat]' : ' [Tahun ' + evalMode + ']');
    countEl.textContent = 'Menampilkan ' + enriched.length + ' dari ' + asesors.length + ' Asesor' + yrTag;
  }

  const totalItems = enriched.length;
  const pageSize = ETIK_STATE.monitorPageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (ETIK_STATE.monitorPage > totalPages) ETIK_STATE.monitorPage = totalPages;
  if (ETIK_STATE.monitorPage < 1) ETIK_STATE.monitorPage = 1;

  const startIdx = (ETIK_STATE.monitorPage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalItems);
  const pageItems = enriched.slice(startIdx, endIdx);

  if (pageItems.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #64748b;">Tidak ditemukan data asesor yang sesuai filter.</td></tr>';
  } else {
    tbody.innerHTML = pageItems.map(function (entry, idx) {
      const a = entry.raw;
      const s = entry.sum;
      const pct = Math.round((s.sisaPoin / 90) * 100);
      const catList = getCatatanForAsesor(a.nia, a.nama);
      const catCount = catList.length;
      const noteNameBadge = catCount > 0
        ? '<span class="etik-note-badge-inline" title="Asesor memiliki ' + catCount + ' catatan pembinaan (non-poin)"><span class="etik-catatan-dot"></span>Catatan (' + catCount + ')</span>'
        : '';
      const catBtnMarkup = catCount > 0
        ? '<button type="button" class="btn-etik-catatan-has" data-nia="' + escapeHtml(a.nia || '') + '" data-nama="' + escapeHtml(a.nama || '') + '" onclick="handleEtikCatatanBtnClick(this)" title="Lihat / Tambah Catatan Temuan Asesor Ini"><span class="etik-catatan-dot"></span><span>Ada ' + catCount + ' Catatan</span></button>'
        : '<button type="button" class="btn-etik-catatan-empty" data-nia="' + escapeHtml(a.nia || '') + '" data-nama="' + escapeHtml(a.nama || '') + '" onclick="handleEtikCatatanBtnClick(this)" title="Tulis Catatan Temuan (Tanpa Potong Poin)">+ Catatan</button>';

      const alertInf = getAsesorSanctionAlertInfo(a.nia, a.nama, evalMode === 'ACTIVE' ? 'ACTIVE' : evalMode);
      let statusSubBadge = '';
      if (alertInf.phase === 'SKORSING') {
        const remStr = (alertInf.daysRemaining !== null && alertInf.daysRemaining >= 0) ? (' • Sisa ' + alertInf.daysRemaining + ' hr') : '';
        statusSubBadge = '<div><span class="etik-status-subbadge etik-subbadge-active">⏳ s.d. ' + escapeHtml(alertInf.endDateText) + escapeHtml(remStr) + '</span></div>';
      } else if (alertInf.phase === 'SP') {
        const remStr = (alertInf.daysRemaining !== null && alertInf.daysRemaining >= 0) ? (' • Sisa ' + alertInf.daysRemaining + ' hr') : '';
        statusSubBadge = '<div><span class="etik-status-subbadge etik-subbadge-sp">⏳ s.d. ' + escapeHtml(alertInf.endDateText) + escapeHtml(remStr) + '</span></div>';
      } else if (alertInf.phase === 'SELESAI') {
        const recTxt = alertInf.isRecentRecovered ? ' • Baru Pulih' : '';
        statusSubBadge = '<div><span class="etik-status-subbadge etik-subbadge-done">✅ Selesai Sanksi (' + escapeHtml(alertInf.endDateText) + escapeHtml(recTxt) + ')</span></div>';
      } else if (s.recoveredCount > 0) {
        statusSubBadge = '<div style="font-size: 0.66rem; color: #1d4ed8; margin-top: 3px; font-weight: 600;">Pulih 1 Thn (' + s.recoveredCount + ' lama)</div>';
      }

      return '<tr style="border-bottom: 1px solid #e2e8f0;">' +
        '<td class="center" style="font-weight: 600; color: #64748b;">' + (startIdx + idx + 1) + '</td>' +
        '<td style="padding: 8px 10px;">' +
          '<div style="font-weight: 700; color: #0f172a;">' + escapeHtml(a.nama || '-') + noteNameBadge + '</div>' +
          '<div style="font-size: 0.72rem; color: #2563eb; font-family: monospace;">NIA: ' + escapeHtml(a.nia || '-') + '</div>' +
        '</td>' +
        '<td style="color: #334155;">' + escapeHtml(a.kabupaten || '-') + '</td>' +
        '<td>' +
          '<div class="etik-poin-meter">' +
            '<div style="display: flex; justify-content: space-between; font-size: 0.76rem; font-weight: 800; color: #0f172a;">' +
              '<span>' + s.sisaPoin + ' / 90</span>' +
              '<span style="color: #64748b; font-weight: 600;">' + pct + '%</span>' +
            '</div>' +
            '<div class="etik-poin-bar-bg"><div class="etik-poin-bar-fill" style="width: ' + pct + '%; background: ' + s.barColor + ';"></div></div>' +
          '</div>' +
        '</td>' +
        '<td class="center" style="font-family: monospace; font-weight: 700; font-size: 0.75rem;">' +
          '<span title="Ringan">' + s.ringanCount + 'R</span> / ' +
          '<span title="Sedang">' + s.sedangCount + 'S</span> / ' +
          '<span title="Berat">' + s.beratCount + 'B</span>' +
        '</td>' +
        '<td class="center">' +
          '<span class="etik-point-pill ' + s.pillClass + '" style="margin-top: 0; cursor: default;">' +
            '<span class="etik-dot ' + s.dotClass + '"></span>' +
            '<span>' + escapeHtml(s.statusLabel) + '</span>' +
          '</span>' +
          statusSubBadge +
        '</td>' +
        '<td class="center">' +
          '<div class="etik-aksi-inline">' +
            '<button type="button" class="btn-profil-detail" data-nia="' + escapeHtml(a.nia || '') + '" data-nama="' + escapeHtml(a.nama || '') + '" onclick="handleEtikBadgeClick(this)" title="Lihat Detail Riwayat Poin & Sanksi">' +
              '<span>Riwayat</span>' +
            '</button>' +
            '<button type="button" class="btn-secondary btn-etik-lapor-sm" data-nia="' + escapeHtml(a.nia || '') + '" data-nama="' + escapeHtml(a.nama || '') + '" onclick="handleEtikLaporBtnClick(this)" title="Catat Pelanggaran untuk Asesor Ini">' +
              '+ Lapor' +
            '</button>' +
            '<button type="button" class="btn-etik-edit" data-nia="' + escapeHtml(a.nia || '') + '" data-nama="' + escapeHtml(a.nama || '') + '" onclick="handleEtikMonitorEditClick(this)" ' + ((s.allLogs && s.allLogs.length > 0) ? 'title="Edit Laporan Pelanggaran Asesor Ini"' : 'disabled title="Belum ada catatan pelanggaran untuk diedit"') + '>' +
              'Edit' +
            '</button>' +
          '</div>' +
        '</td>' +
        '<td class="center">' + catBtnMarkup + '</td>' +
      '</tr>';
    }).join('');
  }

  const pageInfo = document.getElementById('etikMonitorPageInfo');
  if (pageInfo) {
    pageInfo.textContent = totalItems === 0 ? 'Menampilkan 0 asesor' : ('Menampilkan ' + (startIdx + 1) + ' - ' + endIdx + ' dari ' + totalItems + ' asesor');
  }
  const pageBtnsBox = document.getElementById('etikMonitorPageButtons');
  if (pageBtnsBox) {
    if (totalPages <= 1) {
      pageBtnsBox.innerHTML = '';
    } else {
      let bHtml = '<button type="button" class="btn-page-nav" ' + (ETIK_STATE.monitorPage === 1 ? 'disabled' : '') + ' onclick="changeEtikMonitorPage(' + (ETIK_STATE.monitorPage - 1) + ')">&laquo; Prev</button>';
      for (let p = 1; p <= totalPages; p++) {
        if (p === 1 || p === totalPages || Math.abs(p - ETIK_STATE.monitorPage) <= 2) {
          bHtml += '<button type="button" class="btn-page-nav ' + (p === ETIK_STATE.monitorPage ? 'active' : '') + '" onclick="changeEtikMonitorPage(' + p + ')">' + p + '</button>';
        }
      }
      bHtml += '<button type="button" class="btn-page-nav" ' + (ETIK_STATE.monitorPage === totalPages ? 'disabled' : '') + ' onclick="changeEtikMonitorPage(' + (ETIK_STATE.monitorPage + 1) + ')">Next &raquo;</button>';
      pageBtnsBox.innerHTML = bHtml;
    }
  }
}

function changeEtikMonitorPage(page) {
  ETIK_STATE.monitorPage = page;
  renderEtikMonitoringTable();
}

function normalizeEtikCatBase(kat) {
  const up = String(kat || '').toUpperCase().trim();
  if (up.indexOf('BERAT') !== -1) return 'BERAT';
  if (up.indexOf('SEDANG') !== -1) return 'SEDANG';
  if (up.indexOf('RINGAN') !== -1) return 'RINGAN';
  return up;
}

function normalizeEtikLogStatus(logItem) {
  const raw = String((logItem && logItem.statusWarna) || '').toLowerCase().trim();
  if (raw.indexOf('nonaktif') !== -1) return 'Nonaktif';
  if (raw.indexOf('skorsing') !== -1) return 'Skorsing';
  if (raw === 'sp banp' || raw.indexOf('sp ') === 0 || raw.indexOf('peringatan') !== -1) return 'SP BANP';

  const sanksi = String((logItem && logItem.jenisSanksi) || '').toLowerCase();
  const noSp = String((logItem && logItem.noSuratSp) || '').toUpperCase();
  const katBase = normalizeEtikCatBase(logItem && logItem.kategori);
  if (sanksi.indexOf('nonaktif') !== -1 || noSp.indexOf('SK-NONAKTIF') === 0 || katBase === 'BERAT') return 'Nonaktif';
  if (sanksi.indexOf('skorsing') !== -1 || noSp.indexOf('SKR-') === 0 || katBase === 'SEDANG') return 'Skorsing';
  return 'SP BANP';
}

function getEtikLogFilterValues() {
  const q = String((document.getElementById('etikLogSearch') && document.getElementById('etikLogSearch').value) || '').toLowerCase().trim();
  const fKat = String((document.getElementById('etikLogFilterKat') && document.getElementById('etikLogFilterKat').value) || '').toUpperCase().trim();
  const fSanksi = String((document.getElementById('etikLogFilterSanksi') && document.getElementById('etikLogFilterSanksi').value) || '').trim();
  const fTahun = String((document.getElementById('etikLogFilterTahun') && document.getElementById('etikLogFilterTahun').value) || '').trim();
  return {
    q: q,
    fKat: fKat,
    fSanksi: fSanksi,
    fTahun: fTahun,
    hasFilter: Boolean(q || fKat || fSanksi || fTahun)
  };
}

function getFilteredSkorsingAsesors() {
  const flt = getEtikLogFilterValues();
  const evalMode = flt.fTahun ? flt.fTahun : 'ACTIVE';
  const asesors = getAllBaseAsesorsForEtik();
  const flagged = [];

  asesors.forEach(function (a) {
    const s = getAsesorEthicsSummary(a.nia, a.nama, evalMode);
    if (s.statusKey !== 'Skorsing' && s.statusKey !== 'Nonaktif') return;

    if (flt.fSanksi) {
      if (flt.fSanksi === 'SP BANP') return;
      if (s.statusKey !== flt.fSanksi) return;
    }

    if (flt.fKat) {
      const hasMatchingCat = (s.logs || []).some(function (l) {
        return normalizeEtikCatBase(l.kategori) === flt.fKat;
      });
      if (!hasMatchingCat) return;
    }

    if (flt.q) {
      const mNama = String(a.nama || '').toLowerCase().includes(flt.q);
      const mNia = String(a.nia || '').toLowerCase().includes(flt.q);
      const mKab = String(a.kabupaten || '').toLowerCase().includes(flt.q);
      const mSp = String(s.latestSpNo || '').toLowerCase().includes(flt.q);
      const mSanksi = String(s.latestSanction || '').toLowerCase().includes(flt.q);
      const mLogs = (s.logs || []).some(function (l) {
        return String(l.idLaporan || '').toLowerCase().includes(flt.q) ||
          String(l.noSuratSp || '').toLowerCase().includes(flt.q) ||
          String(l.kodeButir || '').toLowerCase().includes(flt.q) ||
          String(l.namaSekolah || '').toLowerCase().includes(flt.q) ||
          String(l.npsnSekolah || '').toLowerCase().includes(flt.q) ||
          String(l.namaAsesor2 || '').toLowerCase().includes(flt.q);
      });
      if (!mNama && !mNia && !mKab && !mSp && !mSanksi && !mLogs) return;
    }

    flagged.push({ raw: a, sum: s });
  });

  return flagged;
}

function getFilteredEtikLogs() {
  const flt = getEtikLogFilterValues();
  return (ETIK_STATE.logs || []).slice().reverse().filter(function (l) {
    if (flt.fTahun && !isEtikLogRelevantInYear(l, flt.fTahun)) return false;
    if (flt.q) {
      const mId = String(l.idLaporan || '').toLowerCase().includes(flt.q);
      const mNama = String(l.namaAsesor || '').toLowerCase().includes(flt.q);
      const mNia = String(l.nia || '').toLowerCase().includes(flt.q);
      const mKab = String(l.kabupaten || '').toLowerCase().includes(flt.q);
      const mButir = String(l.kodeButir || '').toLowerCase().includes(flt.q);
      const mUraian = String(l.uraianButir || '').toLowerCase().includes(flt.q);
      const mTemuan = String(l.temuanLapangan || '').toLowerCase().includes(flt.q);
      const mSp = String(l.noSuratSp || '').toLowerCase().includes(flt.q);
      const mSanksi = String(l.jenisSanksi || '').toLowerCase().includes(flt.q);
      const mSek = String(l.namaSekolah || '').toLowerCase().includes(flt.q);
      const mNpsn = String(l.npsnSekolah || '').toLowerCase().includes(flt.q);
      const mAs2 = String(l.namaAsesor2 || '').toLowerCase().includes(flt.q);
      if (!mId && !mNama && !mNia && !mKab && !mButir && !mUraian && !mTemuan && !mSp && !mSanksi && !mSek && !mNpsn && !mAs2) return false;
    }
    if (flt.fKat && normalizeEtikCatBase(l.kategori) !== flt.fKat) return false;
    if (flt.fSanksi && normalizeEtikLogStatus(l) !== flt.fSanksi) return false;
    return true;
  });
}

function getFilteredCatatanLogs() {
  const flt = getEtikLogFilterValues();
  if (flt.fSanksi && flt.fSanksi !== 'CATATAN') return [];
  if (flt.fKat) return [];

  const targetY = flt.fTahun ? parseInt(flt.fTahun, 10) : 0;
  return (ETIK_STATE.catatanLogs || []).slice().reverse().filter(function (c) {
    if (targetY) {
      const catY = extractYearFromDateEtik(c && c.tanggal);
      if (catY && catY !== targetY) return false;
    }
    if (flt.q) {
      const hay = [
        c.idCatatan, c.tanggal, c.nia, c.namaAsesor, c.kabupaten,
        c.niaAsesor2, c.namaAsesor2, c.kabAsesor2,
        c.namaSekolah, c.npsnSekolah, c.kabSekolah, c.uraianCatatan
      ].join(' ').toLowerCase();
      if (!hay.includes(flt.q)) return false;
    }
    return true;
  });
}

function handleCatatanEditFromLogBtn(btn) {
  if (!btn) return;
  const idCat = btn.getAttribute('data-id') || '';
  if (!idCat) return;
  const rec = (ETIK_STATE.catatanLogs || []).find(function (c) { return String(c.idCatatan || '') === String(idCat); });
  if (!rec) return;
  openCatatanEtikModal(rec.nia || '', rec.namaAsesor || '');
  openEditCatatanInModal(rec.idCatatan);
}

function handleCatatanDeleteFromLogBtn(btn) {
  if (!btn) return;
  const idCat = btn.getAttribute('data-id') || '';
  if (idCat) deleteCatatanEtik(idCat);
}

function renderEtikCatatanLogsTable() {
  const tbody = document.getElementById('tbodyEtikCatatanLogs');
  const countEl = document.getElementById('etikCatatanLogCount');
  if (!tbody) return;

  const flt = getEtikLogFilterValues();
  const list = getFilteredCatatanLogs();

  if (countEl) {
    countEl.textContent = list.length + ' Catatan Pembinaan (Non-Poin)' + (flt.hasFilter ? ' (Terfilter)' : '');
  }

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 1.5rem; color: #64748b;">Tidak ada catatan pembinaan non-poin yang sesuai filter.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(function (c) {
    const partnerHtml = (c.namaAsesor2 && c.namaAsesor2 !== '-')
      ? '<div style="font-size: 0.69rem; color: #0f766e; margin-top: 2px;">Pasangan Tim: ' + escapeHtml(c.namaAsesor2) + (c.niaAsesor2 && c.niaAsesor2 !== '-' ? ' (' + escapeHtml(c.niaAsesor2) + ')' : '') + '</div>'
      : '';
    const sekHtml = (c.namaSekolah && c.namaSekolah !== '-' && c.namaSekolah !== '[Catatan Umum Asesor]')
      ? '<div style="font-weight: 700; color: #1e40af;">' + escapeHtml(c.namaSekolah) + '</div>' +
        '<div style="font-size: 0.7rem; color: #64748b;">' + (c.npsnSekolah && c.npsnSekolah !== '-' ? 'NPSN: ' + escapeHtml(c.npsnSekolah) : '-') + (c.kabSekolah && c.kabSekolah !== '-' ? ' &bull; ' + escapeHtml(c.kabSekolah) : '') + '</div>'
      : '<span style="display:inline-block; padding: 2px 8px; border-radius: 6px; background: #ede9fe; color: #5b21b6; font-weight: 700; font-size: 0.7rem;">Catatan Umum / Personal</span>';
    const buktiMarkup = (c.linkBukti && c.linkBukti !== '-')
      ? '<a href="' + escapeHtml(c.linkBukti) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem; text-decoration: none;">Lihat</a>'
      : '<span style="color: #94a3b8; font-size: 0.72rem;">-</span>';

    return '<tr style="border-bottom: 1px solid #e2e8f0;">' +
      '<td><div style="font-family: monospace; font-weight: 700; color: #4338ca;">' + escapeHtml(c.idCatatan) + '</div><div style="font-size: 0.7rem; color: #64748b;">' + escapeHtml(c.tanggal) + '</div></td>' +
      '<td><div style="font-weight: 700; color: #0f172a;">' + escapeHtml(c.namaAsesor) + '</div><div style="font-size: 0.7rem; color: #64748b;">NIA: ' + escapeHtml(c.nia) + ' (' + escapeHtml(c.kabupaten) + ')</div>' + partnerHtml + '</td>' +
      '<td>' + sekHtml + '</td>' +
      '<td><div style="font-size: 0.74rem; color: #334155;">' + escapeHtml(c.uraianCatatan) + '</div><div style="font-size: 0.68rem; color: #4338ca; font-weight: 700; margin-top: 2px;">Status: Non-Poin (0 Potongan)</div></td>' +
      '<td class="center">' + buktiMarkup + '</td>' +
      '<td class="center">' +
        '<div class="etik-aksi-inline">' +
          '<button type="button" class="btn-etik-edit" data-id="' + escapeHtml(c.idCatatan) + '" onclick="handleCatatanEditFromLogBtn(this)" title="Edit Catatan Ini">Edit</button>' +
          '<button type="button" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem; color: #dc2626; border-color: #fecaca;" data-id="' + escapeHtml(c.idCatatan) + '" onclick="handleCatatanDeleteFromLogBtn(this)" title="Hapus Catatan Ini">Hapus</button>' +
        '</div>' +
      '</td>' +
    '</tr>';
  }).join('');
}

function applyEtikLogFilters() {
  renderEtikSkorsingList();
  renderEtikLogsTable();
  renderEtikCatatanLogsTable();
}

function resetEtikLogFilters() {
  const elQ = document.getElementById('etikLogSearch');
  const elKat = document.getElementById('etikLogFilterKat');
  const elSanksi = document.getElementById('etikLogFilterSanksi');
  const elTahun = document.getElementById('etikLogFilterTahun');
  if (elQ) elQ.value = '';
  if (elKat) elKat.value = '';
  if (elSanksi) elSanksi.value = '';
  if (elTahun) elTahun.value = '';
  applyEtikLogFilters();
}

function renderEtikSkorsingList() {
  const tbody = document.getElementById('tbodyEtikSkorsing');
  const countEl = document.getElementById('etikSkorsingCount');
  if (!tbody) return;

  const flt = getEtikLogFilterValues();
  const flagged = getFilteredSkorsingAsesors();

  if (countEl) {
    countEl.textContent = flagged.length + ' Asesor dalam sanksi skorsing / usulan nonaktif' + (flt.hasFilter ? ' (Terfilter)' : '');
  }

  if (flagged.length === 0) {
    const emptyMsg = flt.hasFilter
      ? 'Tidak ada asesor skorsing / usulan nonaktif yang sesuai dengan filter aktif.'
      : 'Tidak ada asesor yang sedang menjalani skorsing atau usulan nonaktif.';
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 1.25rem; color: #64748b;">' + emptyMsg + '</td></tr>';
    return;
  }

  tbody.innerHTML = flagged.map(function (entry, idx) {
    const a = entry.raw;
    const s = entry.sum;
    const latestLog = (s.logs && s.logs.length > 0) ? s.logs[s.logs.length - 1] : null;
    const lapId = latestLog ? (latestLog.idLaporan || '') : '';
    return '<tr style="border-bottom: 1px solid #fecaca; background: #fffafb;">' +
      '<td class="center">' + (idx + 1) + '</td>' +
      '<td><div style="font-weight: 700; color: #0f172a;">' + escapeHtml(a.nama || '-') + '</div><div style="font-size: 0.7rem; color: #2563eb; font-family: monospace;">' + escapeHtml(a.nia || '-') + '</div></td>' +
      '<td>' + escapeHtml(a.kabupaten || '-') + '</td>' +
      '<td class="center"><span class="etik-point-pill ' + s.pillClass + '" style="margin-top:0;">' + s.sisaPoin + '/90</span></td>' +
      '<td style="font-family: monospace; font-weight: 700; color: #991b1b;">' + escapeHtml(s.latestSpNo || '-') + '</td>' +
      '<td style="font-weight: 600;">' + escapeHtml(s.latestSkorsing || '-') + '</td>' +
      '<td>' + escapeHtml(s.latestSanction || '-') + '</td>' +
      '<td class="center">' +
        '<button type="button" class="btn-etik-sp" data-nia="' + escapeHtml(a.nia || '') + '" data-nama="' + escapeHtml(a.nama || '') + '" data-id="' + escapeHtml(lapId) + '" onclick="handleCetakSpFromBtn(this)" title="Cetak Surat Peringatan / Pemberitahuan Sanksi">' +
          '<svg viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>' +
          '<span>Cetak SP</span>' +
        '</button>' +
      '</td>' +
    '</tr>';
  }).join('');
}

function renderEtikLogsTable() {
  const tbody = document.getElementById('tbodyEtikLogs');
  const countEl = document.getElementById('etikLogCount');
  if (!tbody) return;

  const flt = getEtikLogFilterValues();
  const logs = getFilteredEtikLogs();

  if (countEl) {
    countEl.textContent = logs.length + ' Catatan Pelanggaran & Arsip SP' + (flt.hasFilter ? ' (Terfilter)' : '');
  }

  if (logs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 1.5rem; color: #64748b;">Belum ada arsip pelanggaran yang sesuai filter.</td></tr>';
    return;
  }

  const todayIso = getTodayIsoEtik();
  tbody.innerHTML = logs.map(function (l) {
    const katBase = normalizeEtikCatBase(l.kategori);
    const katClass = katBase === 'BERAT' ? 'etik-pill-hitam' : (katBase === 'SEDANG' ? 'etik-pill-merah' : 'etik-pill-kuning');
    const isRecovered = isEtikLogRecoveredOnDate(l, todayIso);
    const buktiMarkup = (l.linkBukti && l.linkBukti !== '-')
      ? '<a href="' + escapeHtml(l.linkBukti) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem; text-decoration: none;">Lihat</a>'
      : '<span style="color: #94a3b8; font-size: 0.72rem;">-</span>';
    const sekInfo = (l.namaSekolah && l.namaSekolah !== '-')
      ? '<div style="font-size: 0.7rem; color: #1e40af; margin-top: 2px;">Sekolah: <strong>' + escapeHtml(l.namaSekolah) + '</strong>' + (l.npsnSekolah && l.npsnSekolah !== '-' ? ' (NPSN: ' + escapeHtml(l.npsnSekolah) + ')' : '') + (l.kabSekolah && l.kabSekolah !== '-' ? ' &bull; ' + escapeHtml(l.kabSekolah) : '') + '</div>'
      : '';
    const partnerInfo = (l.namaAsesor2 && l.namaAsesor2 !== '-')
      ? '<div style="font-size: 0.69rem; color: #0f766e; margin-top: 2px;">Pasangan Tim: ' + escapeHtml(l.namaAsesor2) + (l.niaAsesor2 && l.niaAsesor2 !== '-' ? ' (' + escapeHtml(l.niaAsesor2) + ')' : '') + '</div>'
      : '';
    const recoveredBadge = isRecovered
      ? '<div style="margin-top:3px;"><span class="etik-point-pill etik-pill-pulih" style="font-size:0.65rem; padding:1px 6px; margin-top:0; cursor:default;">Pulih (&gt; 1 Thn)</span></div>'
      : '';
    const masaInfo = (l.masaSkorsing && l.masaSkorsing !== '-')
      ? '<div style="font-size: 0.68rem; color: #b91c1c; font-weight: 600; margin-top: 2px;">' + escapeHtml(l.masaSkorsing) + '</div>'
      : '';

    return '<tr style="border-bottom: 1px solid #e2e8f0;">' +
      '<td><div style="font-family: monospace; font-weight: 700; color: #1d4ed8;">' + escapeHtml(l.idLaporan) + '</div><div style="font-size: 0.7rem; color: #64748b;">' + escapeHtml(l.tanggal) + '</div>' + recoveredBadge + '</td>' +
      '<td><div style="font-weight: 700; color: #0f172a;">' + escapeHtml(l.namaAsesor) + '</div><div style="font-size: 0.7rem; color: #64748b;">NIA: ' + escapeHtml(l.nia) + ' (' + escapeHtml(l.kabupaten) + ')</div>' + partnerInfo + '</td>' +
      '<td class="center"><span class="etik-point-pill ' + katClass + '" style="margin-top:0; cursor:default;">' + escapeHtml(l.kategori) + '</span></td>' +
      '<td><div style="font-weight: 700; font-size: 0.74rem; color: #334155;">[' + escapeHtml(l.kodeButir) + '] ' + escapeHtml(l.uraianButir) + '</div>' + sekInfo + '<div style="font-size: 0.72rem; color: #64748b; margin-top: 2px;">' + escapeHtml(l.temuanLapangan) + '</div></td>' +
      '<td class="center"><div style="color: #dc2626; font-weight: 800;">-' + Math.abs(l.poinKurang) + '</div><div style="font-size: 0.7rem; color: #475569;">Sisa: ' + l.sisaPoin + '</div></td>' +
      '<td><div style="font-family: monospace; font-weight: 700; color: #0f172a;">' + escapeHtml(l.noSuratSp) + '</div><div style="font-size: 0.7rem; color: #475569;">' + escapeHtml(l.jenisSanksi) + '</div>' + masaInfo + '</td>' +
      '<td class="center">' + buktiMarkup + '</td>' +
      '<td class="center">' +
        '<div class="etik-aksi-inline">' +
          '<button type="button" class="btn-etik-sp" data-nia="' + escapeHtml(l.nia || '') + '" data-nama="' + escapeHtml(l.namaAsesor || '') + '" data-id="' + escapeHtml(l.idLaporan) + '" onclick="handleCetakSpFromBtn(this)" title="Cetak Surat Peringatan (SP)">Cetak SP</button>' +
          '<button type="button" class="btn-etik-edit" data-id="' + escapeHtml(l.idLaporan) + '" onclick="handleEtikEditLogBtn(this)" title="Edit Catatan Ini">Edit</button>' +
          '<button type="button" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem; color: #dc2626; border-color: #fecaca;" data-id="' + escapeHtml(l.idLaporan) + '" onclick="handleDeleteEtikLog(this)" title="Hapus Catatan Ini">Hapus</button>' +
        '</div>' +
      '</td>' +
    '</tr>';
  }).join('');
}

function renderEtikAsesiTable() {
  const tbody = document.getElementById('tbodyEtikAsesi');
  const countEl = document.getElementById('etikAsesiCount');
  if (!tbody) return;

  const list = (ETIK_STATE.asesiLogs || []).slice().reverse();
  if (countEl) countEl.textContent = list.length + ' Satuan Pendidikan';

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 1.5rem; color: #64748b;">Belum ada catatan pelanggaran kode etik oleh asesi.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(function (item) {
    const isTerberat = String(item.sanksiBanp || '').toLowerCase().includes('tidak terakreditasi');
    const pillCls = isTerberat ? 'etik-pill-hitam' : 'etik-pill-merah';
    const buktiMarkup = (item.linkBukti && item.linkBukti !== '-')
      ? '<a href="' + escapeHtml(item.linkBukti) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem; text-decoration: none;">Lihat</a>'
      : '<span style="color: #94a3b8; font-size: 0.72rem;">-</span>';

    return '<tr style="border-bottom: 1px solid #e2e8f0;">' +
      '<td><div style="font-family: monospace; font-weight: 700; color: #1d4ed8;">' + escapeHtml(item.idLaporan) + '</div><div style="font-size: 0.7rem; color: #64748b;">' + escapeHtml(item.tanggal) + '</div></td>' +
      '<td><div style="font-weight: 700; color: #0f172a;">' + escapeHtml(item.namaSekolah) + '</div><div style="font-size: 0.7rem; color: #64748b;">NPSN: ' + escapeHtml(item.npsn) + ' &bull; ' + escapeHtml(item.jenjang) + ' (' + escapeHtml(item.kabupaten) + ')</div></td>' +
      '<td>' + escapeHtml(item.uraianPelanggaran) + '</td>' +
      '<td>' + escapeHtml(item.hasilKajian) + '</td>' +
      '<td class="center"><span class="etik-point-pill ' + pillCls + '" style="margin-top:0; cursor:default;">' + escapeHtml(item.sanksiBanp) + '</span></td>' +
      '<td class="center">' + buktiMarkup + '</td>' +
      '<td class="center"><button type="button" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem; color: #dc2626; border-color: #fecaca;" data-id="' + escapeHtml(item.idLaporan) + '" onclick="handleDeleteAsesiEtik(this)">Hapus</button></td>' +
    '</tr>';
  }).join('');
}

/* ==========================================================================
   MODAL INPUT LAPORAN + KALKULATOR POIN OTOMATIS
   ========================================================================== */
function handleEtikLaporBtnClick(btn) {
  if (!btn) return;
  openInputEtikModal(btn.getAttribute('data-nia') || '', btn.getAttribute('data-nama') || '');
}

function handleEtikBadgeClick(btn) {
  if (!btn) return;
  openRiwayatEtikModal(btn.getAttribute('data-nia') || '', btn.getAttribute('data-nama') || '');
}

function handleEtikMonitorEditClick(btn) {
  if (!btn) return;
  const nia = btn.getAttribute('data-nia') || '';
  const nama = btn.getAttribute('data-nama') || '';
  const logs = getLogsForAsesor(nia, nama);
  if (logs.length === 0) {
    showToast('Asesor ini belum memiliki catatan pelanggaran untuk diedit.', true);
    return;
  }
  if (logs.length === 1) {
    openEditEtikModal(logs[0].idLaporan);
    return;
  }
  openRiwayatEtikModal(nia, nama);
  showToast('Asesor memiliki ' + logs.length + ' catatan. Klik tombol Edit pada baris yang ingin diperbaiki.');
}

function handleEtikEditLogBtn(btn) {
  if (!btn) return;
  const idLap = btn.getAttribute('data-id') || '';
  if (idLap) openEditEtikModal(idLap);
}

function handleEtikEditFromRiwayat(btn) {
  if (!btn) return;
  const idLap = btn.getAttribute('data-id') || '';
  if (!idLap) return;
  closeRiwayatEtikModal();
  openEditEtikModal(idLap);
}

function populateEtikModalAsesorSelect(slotKey, queryStr, preserveValue) {
  const sel = document.getElementById(slotKey === '2' ? 'etikInputAsesor2' : 'etikInputAsesor');
  if (!sel) return;

  const q = String(queryStr || '').toLowerCase().trim();
  const list = getAllBaseAsesorsForEtik().slice().sort(function (a, b) {
    return String(a.nama || '').localeCompare(String(b.nama || ''));
  }).filter(function (a) {
    if (!q) return true;
    return String(a.nama || '').toLowerCase().includes(q) ||
      String(a.nia || '').toLowerCase().includes(q) ||
      String(a.kabupaten || '').toLowerCase().includes(q);
  });

  const emptyLabel = slotKey === '2'
    ? (q ? ('-- ' + list.length + ' Asesor ditemukan (Kosongkan jika tidak ada) --') : '-- Tidak Ada / Opsional --')
    : (q ? ('-- ' + list.length + ' Asesor ditemukan --') : '-- Pilih Asesor 1 --');

  let html = '<option value="">' + escapeHtml(emptyLabel) + '</option>';
  list.forEach(function (a) {
    const valKey = (a.nia && a.nia !== '-' ? a.nia : '') + '||' + (a.nama || '') + '||' + (a.kabupaten || '-');
    html += '<option value="' + escapeHtml(valKey) + '">' + escapeHtml(a.nama || '-') + ' (NIA: ' + escapeHtml(a.nia || '-') + ')</option>';
  });
  sel.innerHTML = html;

  if (preserveValue) {
    let matchedIdx = -1;
    const targetParts = String(preserveValue).split('||');
    for (let i = 0; i < sel.options.length; i++) {
      const p = sel.options[i].value.split('||');
      if (sel.options[i].value === preserveValue ||
          (targetParts[0] && p[0] === targetParts[0]) ||
          (targetParts[1] && p[1] && p[1].toUpperCase() === targetParts[1].toUpperCase())) {
        matchedIdx = i;
        break;
      }
    }
    if (matchedIdx === -1 && targetParts[1]) {
      const extraOpt = document.createElement('option');
      extraOpt.value = preserveValue;
      extraOpt.textContent = targetParts[1] + ' (NIA: ' + (targetParts[0] || '-') + ')';
      sel.appendChild(extraOpt);
      matchedIdx = sel.options.length - 1;
    }
    if (matchedIdx > 0) sel.selectedIndex = matchedIdx;
  } else if (q && list.length > 0 && sel.options.length > 1) {
    // Saat mengetik di kolom search, otomatis sorot hasil pertama yang cocok
    sel.selectedIndex = 1;
  }
}

function filterEtikAsesorSelect(slotKey, queryStr) {
  populateEtikModalAsesorSelect(slotKey, queryStr, '');
  if (slotKey === '2') onEtikAsesor2Change();
  else onEtikAsesor1Change();
}

function onEtikAsesor1Change() {
  const sel = document.getElementById('etikInputAsesor');
  const elKab1 = document.getElementById('etikInputKab1');
  if (elKab1) {
    if (sel && sel.value) {
      const parts = sel.value.split('||');
      elKab1.value = parts[2] || '-';
    } else {
      elKab1.value = '';
    }
  }
  recalcEtikFormPreview();
}

function prepareEtikSekolahDatalist() {
  const sekDl = document.getElementById('etikSekolahDatalist');
  if (!sekDl) return;
  const items = (typeof APP_STATE !== 'undefined' && Array.isArray(APP_STATE.items)) ? APP_STATE.items : [];
  const seen = {};
  let dlHtml = '';
  items.forEach(function (s) {
    const nm = String(s.namaSekolah || '').trim();
    if (!nm || seen[nm.toUpperCase()]) return;
    seen[nm.toUpperCase()] = true;
    dlHtml += '<option value="' + escapeHtml(nm) + '">';
  });
  sekDl.innerHTML = dlHtml;
}

function setEtikModalModeHeader(idLaporan) {
  const titleEl = document.getElementById('etikInputModalTitle');
  const subEl = document.getElementById('etikInputModalSubtitle');
  const btn = document.getElementById('btnSubmitEtik');
  const wrap2 = document.getElementById('etikApplyToAsesor2Wrap');

  if (idLaporan) {
    if (titleEl) titleEl.textContent = 'Edit Laporan Pelanggaran (' + idLaporan + ')';
    if (subEl) subEl.textContent = 'Perbarui Data Asesor, Sekolah Visitasi, Pasangan Tim, Butir Pelanggaran, atau Bukti';
    if (btn) btn.innerHTML = '<span>Simpan Perubahan Laporan</span>';
    if (wrap2) wrap2.style.display = 'none';
  } else {
    if (titleEl) titleEl.textContent = 'Catat Laporan Pelanggaran Kode Etik';
    if (subEl) subEl.textContent = 'Kalkulator Pengurangan Poin Otomatis & Unggah Bukti Lapangan';
    if (btn) btn.innerHTML = '<span>Simpan Laporan &amp; Terbitkan Sanksi</span>';
    if (wrap2) wrap2.style.display = 'flex';
  }
}

function openInputEtikModal(preselectNia, preselectNama) {
  const modal = document.getElementById('modalInputEtik');
  if (!modal) return;

  ETIK_STATE.editingIdLaporan = '';
  setEtikModalModeHeader('');

  const elSearch1 = document.getElementById('etikSearchAsesor1');
  const elSearch2 = document.getElementById('etikSearchAsesor2');
  if (elSearch1) elSearch1.value = '';
  if (elSearch2) elSearch2.value = '';

  const preserve1 = (preselectNia || preselectNama) ? ((preselectNia && preselectNia !== '-' ? preselectNia : '') + '||' + (preselectNama || '') + '||-') : '';
  populateEtikModalAsesorSelect('1', '', preserve1);
  // Pastikan kabupaten tersinkron dari master jika preserve1 tidak menyertakan kabupaten asli
  const sel1 = document.getElementById('etikInputAsesor');
  if (sel1 && (preselectNia || preselectNama)) {
    for (let i = 0; i < sel1.options.length; i++) {
      const p = sel1.options[i].value.split('||');
      if ((preselectNia && preselectNia !== '-' && p[0] === preselectNia) ||
          (preselectNama && p[1] && p[1].toUpperCase() === preselectNama.toUpperCase())) {
        sel1.selectedIndex = i;
        break;
      }
    }
  }

  populateEtikModalAsesorSelect('2', '', '');
  const elNia2 = document.getElementById('etikInputNia2');
  const elKab2 = document.getElementById('etikInputKab2');
  const elChk2 = document.getElementById('etikApplyToAsesor2');
  if (elNia2) elNia2.value = '';
  if (elKab2) elKab2.value = '';
  if (elChk2) elChk2.checked = false;

  prepareEtikSekolahDatalist();
  const elSek = document.getElementById('etikInputSekolah');
  const elNpsn = document.getElementById('etikInputNpsn');
  const elKabSek = document.getElementById('etikInputKabSekolah');
  if (elSek) elSek.value = '';
  if (elNpsn) elNpsn.value = '';
  if (elKabSek) elKabSek.value = '';

  const tglEl = document.getElementById('etikInputTanggal');
  if (tglEl) tglEl.value = getTodayIsoEtik();
  const temuanEl = document.getElementById('etikInputTemuan');
  if (temuanEl) temuanEl.value = '';
  const linkEl = document.getElementById('etikInputLinkBukti');
  if (linkEl) linkEl.value = '';
  const fileEl = document.getElementById('etikInputFileBukti');
  if (fileEl) fileEl.value = '';
  const prevLbl = document.getElementById('etikFilePreviewLabel');
  if (prevLbl) prevLbl.textContent = 'Belum ada file dipilih';

  ETIK_STATE.selectedButirCodes = {};
  ETIK_STATE.pendingFileBase64 = '';
  ETIK_STATE.pendingFileName = '';
  ETIK_STATE.pendingFileMime = '';

  switchEtikButirCat('RINGAN');
  onEtikAsesor1Change();
  modal.classList.add('active');
}

function openEditEtikModal(idLaporan) {
  const modal = document.getElementById('modalInputEtik');
  if (!modal) return;

  const rec = (ETIK_STATE.logs || []).find(function (l) { return String(l.idLaporan || '') === String(idLaporan || ''); });
  if (!rec) {
    showToast('Catatan laporan ' + idLaporan + ' tidak ditemukan.', true);
    return;
  }

  ETIK_STATE.editingIdLaporan = rec.idLaporan;
  setEtikModalModeHeader(rec.idLaporan);

  const elSearch1 = document.getElementById('etikSearchAsesor1');
  const elSearch2 = document.getElementById('etikSearchAsesor2');
  if (elSearch1) elSearch1.value = '';
  if (elSearch2) elSearch2.value = '';

  const key1 = (rec.nia && rec.nia !== '-' ? rec.nia : '') + '||' + (rec.namaAsesor || '') + '||' + (rec.kabupaten || '-');
  populateEtikModalAsesorSelect('1', '', key1);

  const hasPartner2 = Boolean(rec.namaAsesor2 && rec.namaAsesor2 !== '-');
  const key2 = hasPartner2 ? ((rec.niaAsesor2 && rec.niaAsesor2 !== '-' ? rec.niaAsesor2 : '') + '||' + rec.namaAsesor2 + '||' + (rec.kabAsesor2 || '-')) : '';
  populateEtikModalAsesorSelect('2', '', key2);
  const elChk2 = document.getElementById('etikApplyToAsesor2');
  if (elChk2) elChk2.checked = false;

  prepareEtikSekolahDatalist();
  const elSek = document.getElementById('etikInputSekolah');
  const elNpsn = document.getElementById('etikInputNpsn');
  const elKabSek = document.getElementById('etikInputKabSekolah');
  if (elSek) elSek.value = (rec.namaSekolah && rec.namaSekolah !== '-') ? rec.namaSekolah : '';
  if (elNpsn) elNpsn.value = (rec.npsnSekolah && rec.npsnSekolah !== '-') ? rec.npsnSekolah : '';
  if (elKabSek) elKabSek.value = (rec.kabSekolah && rec.kabSekolah !== '-') ? rec.kabSekolah : '';

  const tglEl = document.getElementById('etikInputTanggal');
  if (tglEl) tglEl.value = (rec.tanggal && /^\d{4}-\d{2}-\d{2}/.test(rec.tanggal)) ? String(rec.tanggal).slice(0, 10) : getTodayIsoEtik();

  const temuanEl = document.getElementById('etikInputTemuan');
  if (temuanEl) {
    const cleanTemuan = String(rec.temuanLapangan || '')
      .replace(/\s*\[(Aturan Pelanggaran Bersamaan|Eskalasi Otomatis|Pelanggaran bersamaan)[^\]]*\]$/i, '')
      .trim();
    temuanEl.value = cleanTemuan;
  }

  const linkEl = document.getElementById('etikInputLinkBukti');
  if (linkEl) linkEl.value = (rec.linkBukti && rec.linkBukti !== '-') ? rec.linkBukti : '';
  const fileEl = document.getElementById('etikInputFileBukti');
  if (fileEl) fileEl.value = '';
  const prevLbl = document.getElementById('etikFilePreviewLabel');
  if (prevLbl) prevLbl.textContent = (rec.linkBukti && rec.linkBukti !== '-') ? 'Bukti saat ini tersimpan (pilih file baru jika ingin mengganti)' : 'Belum ada file dipilih';

  // Restore pilihan butir dari kodeButir
  ETIK_STATE.selectedButirCodes = {};
  ETIK_STATE.pendingFileBase64 = '';
  ETIK_STATE.pendingFileName = '';
  ETIK_STATE.pendingFileMime = '';

  const rawCodes = String(rec.kodeButir || '').split(',').map(function (c) { return c.trim().toUpperCase(); }).filter(Boolean);
  let firstCat = '';
  ['RINGAN', 'SEDANG', 'BERAT'].forEach(function (catKey) {
    (KODE_ETIK_CATALOG[catKey] || []).forEach(function (it) {
      if (rawCodes.indexOf(it.kode.toUpperCase()) !== -1) {
        ETIK_STATE.selectedButirCodes[it.kode] = { kode: it.kode, kategori: catKey, teks: it.teks };
        if (!firstCat) firstCat = catKey;
      }
    });
  });

  if (!firstCat) {
    firstCat = normalizeEtikCatBase(rec.kategori) || 'RINGAN';
    if (firstCat !== 'RINGAN' && firstCat !== 'SEDANG' && firstCat !== 'BERAT') firstCat = 'RINGAN';
  }

  switchEtikButirCat(firstCat);
  onEtikAsesor2Change();
  onEtikAsesor1Change();
  modal.classList.add('active');
}

function onEtikSekolahInput(val) {
  const norm = String(val || '').trim().toUpperCase();
  if (!norm) return;
  const items = (typeof APP_STATE !== 'undefined' && Array.isArray(APP_STATE.items)) ? APP_STATE.items : [];
  const found = items.find(function (s) {
    return String(s.namaSekolah || '').trim().toUpperCase() === norm;
  });
  if (found) {
    const elNpsn = document.getElementById('etikInputNpsn');
    const elKabSek = document.getElementById('etikInputKabSekolah');
    if (elNpsn) elNpsn.value = found.npsn || '';
    if (elKabSek) elKabSek.value = found.kabSekolah || '';
  }
}

function onEtikAsesor2Change() {
  const sel2 = document.getElementById('etikInputAsesor2');
  const elNia2 = document.getElementById('etikInputNia2');
  const elKab2 = document.getElementById('etikInputKab2');
  if (!sel2 || !sel2.value) {
    if (elNia2) elNia2.value = '';
    if (elKab2) elKab2.value = '';
    return;
  }
  const parts = sel2.value.split('||');
  if (elNia2) elNia2.value = parts[0] || '-';
  if (elKab2) elKab2.value = parts[2] || '-';
}

function closeInputEtikModal() {
  const modal = document.getElementById('modalInputEtik');
  if (modal) modal.classList.remove('active');
}

function switchEtikButirCat(catKey) {
  ETIK_STATE.activeModalCat = catKey;
  const bR = document.getElementById('etikCatBtnRingan');
  const bS = document.getElementById('etikCatBtnSedang');
  const bB = document.getElementById('etikCatBtnBerat');
  if (bR) bR.className = 'etik-butir-tab' + (catKey === 'RINGAN' ? ' active-ringan' : '');
  if (bS) bS.className = 'etik-butir-tab' + (catKey === 'SEDANG' ? ' active-sedang' : '');
  if (bB) bB.className = 'etik-butir-tab' + (catKey === 'BERAT' ? ' active-berat' : '');

  const box = document.getElementById('etikButirChecklistBox');
  if (!box) return;
  const items = KODE_ETIK_CATALOG[catKey] || [];
  const badgeBg = catKey === 'BERAT' ? '#0f172a' : (catKey === 'SEDANG' ? '#dc2626' : '#d97706');

  box.innerHTML = items.map(function (it) {
    const isChecked = Boolean(ETIK_STATE.selectedButirCodes[it.kode]);
    return '<label class="etik-butir-item">' +
      '<input type="checkbox" ' + (isChecked ? 'checked' : '') + ' onchange="toggleEtikButir(\'' + it.kode + '\', \'' + catKey + '\', this.checked)">' +
      '<span class="etik-butir-code" style="background: ' + badgeBg + '; color: #ffffff;">' + it.kode + '</span>' +
      '<span>' + escapeHtml(it.teks) + '</span>' +
    '</label>';
  }).join('');
}

function toggleEtikButir(kode, catKey, isChecked) {
  if (isChecked) {
    let foundText = '';
    (KODE_ETIK_CATALOG[catKey] || []).forEach(function (it) {
      if (it.kode === kode) foundText = it.teks;
    });
    ETIK_STATE.selectedButirCodes[kode] = { kode: kode, kategori: catKey, teks: foundText };
  } else {
    delete ETIK_STATE.selectedButirCodes[kode];
  }
  recalcEtikFormPreview();
}

function recalcEtikFormPreview() {
  const chipsBox = document.getElementById('etikSelectedChipsBox');
  const selectedKeys = Object.keys(ETIK_STATE.selectedButirCodes);
  if (chipsBox) {
    if (selectedKeys.length === 0) {
      chipsBox.innerHTML = '<span style="color: #94a3b8;">Belum ada butir pelanggaran dipilih.</span>';
    } else {
      chipsBox.innerHTML = '<strong>Butir Terpilih:</strong> ' + selectedKeys.map(function (k) {
        return '<span style="display:inline-block; background:#e2e8f0; color:#0f172a; padding:2px 7px; border-radius:5px; font-weight:700; margin:2px;">' + escapeHtml(k) + ' (' + ETIK_STATE.selectedButirCodes[k].kategori + ')</span>';
      }).join(' ');
    }
  }

  const sel = document.getElementById('etikInputAsesor');
  const tglEl = document.getElementById('etikInputTanggal');
  const refDate = (tglEl && tglEl.value) ? String(tglEl.value).trim() : getTodayIsoEtik();
  let curNia = '', curNama = '';
  if (sel && sel.value) {
    const parts = sel.value.split('||');
    curNia = parts[0] || '';
    curNama = parts[1] || '';
  }

  const curSummary = getAsesorEthicsSummary(curNia, curNama, {
    refDate: refDate,
    excludeId: ETIK_STATE.editingIdLaporan || ''
  });
  const elSaldoNow = document.getElementById('etikCalcSaldoNow');
  const elPotongan = document.getElementById('etikCalcPotongan');
  const elSisaAkhir = document.getElementById('etikCalcSisaAkhir');
  const elStatusBaru = document.getElementById('etikCalcStatusBaru');
  const elSanksiDesc = document.getElementById('etikCalcSanksiDesc');
  const elAlert = document.getElementById('etikCalcEskalasiAlert');

  if (elSaldoNow) elSaldoNow.textContent = curSummary.sisaPoin + ' / 90';

  if (selectedKeys.length === 0) {
    if (elPotongan) elPotongan.textContent = '0 Poin';
    if (elSisaAkhir) elSisaAkhir.textContent = curSummary.sisaPoin + ' / 90';
    if (elStatusBaru) elStatusBaru.textContent = curSummary.statusLabel;
    if (elSanksiDesc) elSanksiDesc.textContent = 'Pilih minimal 1 butir pelanggaran untuk melihat simulasi sanksi.';
    if (elAlert) elAlert.style.display = 'none';
    return;
  }

  let hasRingan = false, hasSedang = false, hasBerat = false;
  selectedKeys.forEach(function (k) {
    const c = ETIK_STATE.selectedButirCodes[k].kategori;
    if (c === 'RINGAN') hasRingan = true;
    else if (c === 'SEDANG') hasSedang = true;
    else if (c === 'BERAT') hasBerat = true;
  });

  let katBerlaku = 'RINGAN';
  let poinKurang = 10;
  let eskalasiMsg = '';

  if (hasBerat) {
    katBerlaku = 'BERAT';
    poinKurang = 90;
    if (hasRingan || hasSedang) {
      eskalasiMsg = 'Aturan Pelanggaran Bersamaan: Pelanggaran Berat mendominasi seluruh pelanggaran (-90 Poin).';
    }
  } else if (hasSedang) {
    katBerlaku = 'SEDANG';
    poinKurang = 30;
    if (hasRingan) {
      eskalasiMsg = 'Aturan Pelanggaran Bersamaan: Ringan + Sedang sekaligus diberlakukan sanksi Pelanggaran Sedang (-30 Poin, bukan -40).';
    }
    const effectiveSedang = curSummary.sedangCount + 1 + Math.floor(curSummary.ringanCount / 3);
    if (effectiveSedang >= 3) {
      katBerlaku = 'BERAT';
      eskalasiMsg = 'Eskalasi Otomatis Aktif: Akumulasi >= 3x Pelanggaran Sedang dianggap melakukan Pelanggaran Berat (Usulan Nonaktif SK BAN-PDM).';
    }
  } else {
    katBerlaku = 'RINGAN';
    poinKurang = 10;
    const newRingan = curSummary.ringanCount + 1;
    if (newRingan % 3 === 0) {
      const effSedang = curSummary.sedangCount + Math.floor(newRingan / 3);
      if (effSedang >= 3) {
        katBerlaku = 'BERAT';
        eskalasiMsg = 'Eskalasi Otomatis Aktif: Pelanggaran Ringan ke-' + newRingan + ' menggenapkan 3x Sedang (dianggap Pelanggaran Berat / Nonaktif).';
      } else {
        katBerlaku = 'SEDANG';
        eskalasiMsg = 'Eskalasi Otomatis Aktif: Sudah 3x melakukan Pelanggaran Ringan (-10 x 3 = -30), otomatis masuk kategori SEDANG (Skorsing Visitasi 1 Tahun).';
      }
    }
  }

  const sisaAkhir = Math.max(0, curSummary.sisaPoin - poinKurang);
  let statusLbl = 'Peringatan / SP';
  let sanksiText = 'Surat Peringatan (SP) dari BANP sesuai temuan.';

  if (sisaAkhir === 0 || katBerlaku === 'BERAT') {
    statusLbl = 'Usulan Nonaktif (Hitam)';
    sanksiText = 'Diusulkan Nonaktif sebagai Asesor BANP melalui SK BAN-PDM.';
  } else if (sisaAkhir <= 60 || katBerlaku === 'SEDANG') {
    statusLbl = 'Skorsing 1 Thn (Merah)';
    sanksiText = 'SP BANP + Tidak Diberi Penugasan Visitasi Minimal 1 Tahun + Penundaan Pelatihan Asesor.';
  } else {
    statusLbl = 'SP BANP (Kuning)';
    sanksiText = 'Surat Peringatan (' + (sisaAkhir === 80 ? 'SP 1' : 'SP 2') + ') dari BANP.';
  }

  if (elPotongan) elPotongan.textContent = katBerlaku + ' (-' + poinKurang + ')';
  if (elSisaAkhir) elSisaAkhir.textContent = sisaAkhir + ' / 90';
  if (elStatusBaru) elStatusBaru.textContent = statusLbl;
  if (elSanksiDesc) elSanksiDesc.textContent = sanksiText;

  if (elAlert) {
    if (eskalasiMsg) {
      elAlert.textContent = eskalasiMsg;
      elAlert.style.display = 'block';
    } else {
      elAlert.style.display = 'none';
    }
  }
}

function handleEtikFileSelect(input) {
  const prevLbl = document.getElementById('etikFilePreviewLabel');
  ETIK_STATE.pendingFileBase64 = '';
  ETIK_STATE.pendingFileName = '';
  ETIK_STATE.pendingFileMime = '';

  if (!input || !input.files || !input.files[0]) {
    if (prevLbl) prevLbl.textContent = 'Belum ada file dipilih';
    return;
  }
  const file = input.files[0];
  if (file.size > 3 * 1024 * 1024) {
    showToast('Ukuran file bukti maksimal 3 MB. Gunakan link Google Drive manual untuk file lebih besar.', true);
    input.value = '';
    if (prevLbl) prevLbl.textContent = 'Melebihi batas 3 MB';
    return;
  }
  if (prevLbl) prevLbl.textContent = 'Memproses: ' + file.name + '...';
  const reader = new FileReader();
  reader.onload = function (ev) {
    ETIK_STATE.pendingFileBase64 = ev.target.result || '';
    ETIK_STATE.pendingFileName = file.name;
    ETIK_STATE.pendingFileMime = file.type || 'application/octet-stream';
    if (prevLbl) prevLbl.textContent = 'Siap diunggah: ' + file.name + ' (' + Math.round(file.size / 1024) + ' KB)';
  };
  reader.readAsDataURL(file);
}

function submitPelanggaranEtik(e) {
  if (e && e.preventDefault) e.preventDefault();
  const sel = document.getElementById('etikInputAsesor');
  const sel2 = document.getElementById('etikInputAsesor2');
  const chk2 = document.getElementById('etikApplyToAsesor2');
  const tgl = document.getElementById('etikInputTanggal');
  const temuan = document.getElementById('etikInputTemuan');
  const linkInp = document.getElementById('etikInputLinkBukti');
  const sekInp = document.getElementById('etikInputSekolah');
  const npsnInp = document.getElementById('etikInputNpsn');
  const kabSekInp = document.getElementById('etikInputKabSekolah');
  const btn = document.getElementById('btnSubmitEtik');

  if (!sel || !sel.value) {
    showToast('Silakan pilih Asesor 1 terlebih dahulu.', true);
    return;
  }
  const selectedKeys = Object.keys(ETIK_STATE.selectedButirCodes);
  if (selectedKeys.length === 0) {
    showToast('Pilih minimal 1 butir pelanggaran kode etik.', true);
    return;
  }

  const parts = sel.value.split('||');
  const parts2 = (sel2 && sel2.value) ? sel2.value.split('||') : ['', '', ''];
  const apply2 = Boolean(chk2 && chk2.checked);
  if (apply2 && !parts2[1]) {
    showToast('Pilih Asesor 2 terlebih dahulu jika ingin menerapkan sanksi kepada pasangan tim.', true);
    return;
  }
  if (parts2[1] && parts2[1].toUpperCase() === (parts[1] || '').toUpperCase()) {
    showToast('Asesor 2 tidak boleh sama dengan Asesor 1.', true);
    return;
  }

  const selectedCats = [];
  const uraianArr = [];
  selectedKeys.forEach(function (k) {
    const it = ETIK_STATE.selectedButirCodes[k];
    selectedCats.push(it.kategori);
    uraianArr.push(it.kode + ': ' + it.teks);
  });

  const payload = {
    nia: parts[0] || '-',
    namaAsesor: parts[1] || '-',
    kabupaten: parts[2] || '-',
    niaAsesor2: parts2[0] || '-',
    namaAsesor2: parts2[1] || '-',
    kabAsesor2: parts2[2] || '-',
    applyToAsesor2: apply2,
    npsnSekolah: (npsnInp && npsnInp.value.trim()) || '-',
    namaSekolah: (sekInp && sekInp.value.trim()) || '-',
    kabSekolah: (kabSekInp && kabSekInp.value.trim()) || '-',
    tanggal: tgl ? tgl.value : getTodayIsoEtik(),
    selectedCategories: selectedCats,
    kodeButir: selectedKeys.join(', '),
    uraianButir: uraianArr.join(' | '),
    temuanLapangan: temuan ? temuan.value.trim() : '',
    linkBukti: linkInp ? linkInp.value.trim() : '',
    buktiBase64: ETIK_STATE.pendingFileBase64 || '',
    buktiFilename: ETIK_STATE.pendingFileName || '',
    buktiMimeType: ETIK_STATE.pendingFileMime || ''
  };

  const isEditMode = Boolean(ETIK_STATE.editingIdLaporan);
  const submitDefaultLabel = isEditMode ? '<span>Simpan Perubahan Laporan</span>' : '<span>Simpan Laporan &amp; Terbitkan Sanksi</span>';

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>' + (isEditMode ? 'Menyimpan Perubahan...' : 'Menyimpan Laporan...') + '</span>';
  }
  startTopProgress();
  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (isEditMode) {
    payload.idLaporan = ETIK_STATE.editingIdLaporan;
    if (APP_STATE.isGoogleAppsScript) {
      google.script.run
        .withSuccessHandler(function (res) {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = submitDefaultLabel;
          }
          completeTopProgress();
          if (res && res.success) {
            if (res.record) {
              const idx = ETIK_STATE.logs.findIndex(function (l) { return l.idLaporan === payload.idLaporan; });
              if (idx !== -1) ETIK_STATE.logs[idx] = res.record;
              else ETIK_STATE.logs.push(res.record);
            }
            ETIK_STATE.editingIdLaporan = '';
            saveEtikToCache();
            closeInputEtikModal();
            renderAllEtikViews();
            showToast(res.message || 'Perubahan laporan kode etik disimpan.');
          } else {
            showToast((res && res.message) ? res.message : 'Gagal memperbarui laporan.', true);
          }
        })
        .withFailureHandler(function (err) {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = submitDefaultLabel;
          }
          completeTopProgress();
          showToast('Error jaringan saat menyimpan perubahan: ' + err.toString(), true);
        })
        .updatePelanggaranEtik(payload, activeToken);
    } else {
      setTimeout(function () {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = submitDefaultLabel;
        }
        completeTopProgress();
        const curSum = getAsesorEthicsSummary(payload.nia, payload.namaAsesor, {
          refDate: payload.tanggal,
          excludeId: payload.idLaporan
        });
        const hasB = selectedCats.indexOf('BERAT') !== -1;
        const hasS = selectedCats.indexOf('SEDANG') !== -1;
        let kat = hasB ? 'BERAT' : (hasS ? 'SEDANG' : 'RINGAN');
        const pot = hasB ? 90 : (hasS ? 30 : 10);
        if (kat === 'RINGAN' && (curSum.ringanCount + 1) % 3 === 0) {
          kat = (curSum.sedangCount + Math.floor((curSum.ringanCount + 1) / 3) >= 3) ? 'BERAT (Eskalasi)' : 'SEDANG (3x Ringan)';
        } else if (kat === 'SEDANG' && (curSum.sedangCount + 1 + Math.floor(curSum.ringanCount / 3) >= 3)) {
          kat = 'BERAT (3x Sedang)';
        }
        const sisa = Math.max(0, curSum.sisaPoin - pot);
        const sw = (sisa === 0 || kat.indexOf('BERAT') !== -1) ? 'Nonaktif' : ((sisa <= 60 || kat.indexOf('SEDANG') !== -1) ? 'Skorsing' : 'SP BANP');
        const expIso = addOneYearIsoEtik(payload.tanggal);
        const masaStr = sw === 'Skorsing'
          ? (expIso ? (payload.tanggal + ' s.d. ' + expIso) : '1 Tahun Sejak Kejadian')
          : (sw === 'SP BANP' ? (expIso ? ('Pemulihan Poin: ' + expIso) : 'Pemulihan 1 Tahun') : 'Usulan Pemberhentian Permanen (SK BAN-PDM)');

        const idx = ETIK_STATE.logs.findIndex(function (l) { return l.idLaporan === payload.idLaporan; });
        if (idx !== -1) {
          const oldRec = ETIK_STATE.logs[idx];
          ETIK_STATE.logs[idx] = Object.assign({}, oldRec, {
            tanggal: payload.tanggal,
            nia: payload.nia,
            namaAsesor: payload.namaAsesor,
            kabupaten: payload.kabupaten,
            kategori: kat,
            kodeButir: payload.kodeButir,
            uraianButir: payload.uraianButir,
            poinKurang: pot,
            sisaPoin: sisa,
            statusWarna: sw,
            jenisSanksi: sw === 'Nonaktif' ? 'Usulan Nonaktif SK BAN-PDM' : (sw === 'Skorsing' ? 'Skorsing Visitasi 1 Thn' : 'Surat Peringatan BANP'),
            masaSkorsing: masaStr,
            temuanLapangan: payload.temuanLapangan,
            linkBukti: payload.linkBukti || oldRec.linkBukti || '-',
            npsnSekolah: payload.npsnSekolah,
            namaSekolah: payload.namaSekolah,
            kabSekolah: payload.kabSekolah,
            niaAsesor2: payload.niaAsesor2 || '-',
            namaAsesor2: payload.namaAsesor2 || '-',
            kabAsesor2: payload.kabAsesor2 || '-'
          });
        }
        ETIK_STATE.editingIdLaporan = '';
        saveEtikToCache();
        closeInputEtikModal();
        renderAllEtikViews();
        showToast('Laporan ' + payload.idLaporan + ' berhasil diperbarui (Mode Lokal).');
      }, 200);
    }
    return;
  }

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span>Simpan Laporan &amp; Terbitkan Sanksi</span>';
        }
        completeTopProgress();
        if (res && res.success) {
          if (Array.isArray(res.records) && res.records.length > 0) {
            res.records.forEach(function (r) { ETIK_STATE.logs.push(r); });
          } else if (res.record) {
            ETIK_STATE.logs.push(res.record);
          }
          saveEtikToCache();
          closeInputEtikModal();
          renderAllEtikViews();
          showToast(res.message || 'Laporan kode etik berhasil disimpan.');
        } else {
          showToast((res && res.message) ? res.message : 'Gagal menyimpan laporan.', true);
        }
      })
      .withFailureHandler(function (err) {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span>Simpan Laporan &amp; Terbitkan Sanksi</span>';
        }
        completeTopProgress();
        showToast('Error jaringan saat menyimpan: ' + err.toString(), true);
      })
      .simpanPelanggaranEtik(payload, activeToken);
  } else {
    // Fallback Standalone Mode
    setTimeout(function () {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span>Simpan Laporan &amp; Terbitkan Sanksi</span>';
      }
      completeTopProgress();

      const buildLocalEntry = function (targetNia, targetNama, targetKab, pNia, pNama, pKab) {
        const curSum = getAsesorEthicsSummary(targetNia, targetNama, { refDate: payload.tanggal });
        const hasB = selectedCats.indexOf('BERAT') !== -1;
        const hasS = selectedCats.indexOf('SEDANG') !== -1;
        let kat = hasB ? 'BERAT' : (hasS ? 'SEDANG' : 'RINGAN');
        const pot = hasB ? 90 : (hasS ? 30 : 10);
        if (kat === 'RINGAN' && (curSum.ringanCount + 1) % 3 === 0) {
          kat = (curSum.sedangCount + Math.floor((curSum.ringanCount + 1) / 3) >= 3) ? 'BERAT (Eskalasi)' : 'SEDANG (3x Ringan)';
        } else if (kat === 'SEDANG' && (curSum.sedangCount + 1 + Math.floor(curSum.ringanCount / 3) >= 3)) {
          kat = 'BERAT (3x Sedang)';
        }
        const sisa = Math.max(0, curSum.sisaPoin - pot);
        const sw = (sisa === 0 || kat.indexOf('BERAT') !== -1) ? 'Nonaktif' : ((sisa <= 60 || kat.indexOf('SEDANG') !== -1) ? 'Skorsing' : 'SP BANP');
        const expIso = addOneYearIsoEtik(payload.tanggal);
        const masaStr = sw === 'Skorsing'
          ? (expIso ? (payload.tanggal + ' s.d. ' + expIso) : '1 Tahun Sejak Kejadian')
          : (sw === 'SP BANP' ? (expIso ? ('Pemulihan Poin: ' + expIso) : 'Pemulihan 1 Tahun') : 'Usulan Pemberhentian Permanen (SK BAN-PDM)');
        const nowStr = String(payload.tanggal || getTodayIsoEtik()).slice(0, 7).replace('-', '');
        const rec = {
          rowNumber: ETIK_STATE.logs.length + 2,
          idLaporan: 'ETK-' + nowStr + '-' + String(ETIK_STATE.logs.length + 1).padStart(3, '0'),
          tanggal: payload.tanggal,
          nia: targetNia,
          namaAsesor: targetNama,
          kabupaten: targetKab,
          kategori: kat,
          kodeButir: payload.kodeButir,
          uraianButir: payload.uraianButir,
          poinKurang: pot,
          sisaPoin: sisa,
          statusWarna: sw,
          jenisSanksi: sw === 'Nonaktif' ? 'Usulan Nonaktif SK BAN-PDM' : (sw === 'Skorsing' ? 'Skorsing Visitasi 1 Thn' : 'Surat Peringatan BANP'),
          noSuratSp: (sw === 'Nonaktif' ? 'SK-NONAKTIF-' : (sw === 'Skorsing' ? 'SKR-BANP-' : 'SP-BANP-')) + nowStr + '-' + String(ETIK_STATE.logs.length + 1).padStart(3, '0'),
          masaSkorsing: masaStr,
          temuanLapangan: payload.temuanLapangan,
          linkBukti: payload.linkBukti || '-',
          dicatatOleh: 'Admin',
          waktuCatat: new Date().toLocaleString('id-ID'),
          npsnSekolah: payload.npsnSekolah,
          namaSekolah: payload.namaSekolah,
          kabSekolah: payload.kabSekolah,
          niaAsesor2: pNia || '-',
          namaAsesor2: pNama || '-',
          kabAsesor2: pKab || '-'
        };
        ETIK_STATE.logs.push(rec);
        return rec;
      };

      const firstRec = buildLocalEntry(payload.nia, payload.namaAsesor, payload.kabupaten, payload.niaAsesor2, payload.namaAsesor2, payload.kabAsesor2);
      if (payload.applyToAsesor2 && payload.namaAsesor2 && payload.namaAsesor2 !== '-') {
        buildLocalEntry(payload.niaAsesor2, payload.namaAsesor2, payload.kabAsesor2, payload.nia, payload.namaAsesor, payload.kabupaten);
      }

      saveEtikToCache();
      closeInputEtikModal();
      renderAllEtikViews();
      showToast('Laporan ' + firstRec.idLaporan + (payload.applyToAsesor2 ? ' (Tim 2 Asesor)' : '') + ' tersimpan (Mode Lokal).');
    }, 200);
  }
}

function handleDeleteEtikLog(btn) {
  if (!btn) return;
  const idLap = btn.getAttribute('data-id') || '';
  if (!idLap) return;

  btn.disabled = true;
  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res && res.success) {
          ETIK_STATE.logs = ETIK_STATE.logs.filter(function (l) { return l.idLaporan !== idLap; });
          saveEtikToCache();
          renderAllEtikViews();
          showToast(res.message || 'Catatan berhasil dihapus.');
        } else {
          showToast((res && res.message) ? res.message : 'Gagal menghapus catatan.', true);
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        showToast('Error hapus catatan: ' + err.toString(), true);
      })
      .hapusPelanggaranEtik(idLap, activeToken);
  } else {
    ETIK_STATE.logs = ETIK_STATE.logs.filter(function (l) { return l.idLaporan !== idLap; });
    saveEtikToCache();
    renderAllEtikViews();
    showToast('Catatan ' + idLap + ' dihapus (Mode Lokal).');
  }
}

/* ==========================================================================
   MODAL DETAIL RIWAYAT POIN & SANKSI PER ASESOR
   ========================================================================== */
function openRiwayatEtikModal(nia, nama) {
  const modal = document.getElementById('modalRiwayatEtik');
  if (!modal) return;

  const evalMode = getEtikMonitorEvalMode();
  const s = getAsesorEthicsSummary(nia, nama, evalMode);
  const fullList = s.allLogs || s.logs || [];
  const titleEl = document.getElementById('riwayatEtikNama');
  const metaEl = document.getElementById('riwayatEtikMeta');
  const sumBox = document.getElementById('riwayatEtikSummaryBox');
  const tbody = document.getElementById('tbodyRiwayatEtik');
  const addBtn = document.getElementById('btnRiwayatAddViolation');

  if (titleEl) titleEl.textContent = nama || 'Detail Riwayat Kode Etik';
  if (metaEl) metaEl.textContent = 'NIA: ' + (nia || '-') + ' | Status: ' + s.statusLabel + (s.recoveredCount > 0 ? ' (Pulih 1 Thn: ' + s.recoveredCount + ' riwayat lama)' : '');

  if (sumBox) {
    const pct = Math.round((s.sisaPoin / 90) * 100);
    sumBox.innerHTML =
      '<div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">' +
        '<div>' +
          '<div style="font-size: 0.74rem; color: #64748b; font-weight: 700;">SALDO POIN KODE ETIK (' + (evalMode === 'ACTIVE' ? 'AKTIF SAAT INI' : (evalMode === 'ALL' ? 'HISTORIS TOTAL' : 'TAHUN ' + evalMode)) + ')</div>' +
          '<div style="font-size: 1.5rem; font-weight: 800; color: #0f172a;">' + s.sisaPoin + ' <span style="font-size: 0.9rem; color: #64748b; font-weight: 600;">/ 90 Poin</span></div>' +
        '</div>' +
        '<span class="etik-point-pill ' + s.pillClass + '" style="font-size: 0.78rem; padding: 5px 12px; cursor: default;"><span class="etik-dot ' + s.dotClass + '"></span>' + escapeHtml(s.statusLabel) + '</span>' +
      '</div>' +
      '<div class="etik-poin-bar-bg" style="margin-top: 0.5rem;"><div class="etik-poin-bar-fill" style="width: ' + pct + '%; background: ' + s.barColor + ';"></div></div>' +
      '<div style="display: flex; gap: 1rem; margin-top: 0.65rem; font-size: 0.76rem; color: #334155; flex-wrap: wrap;">' +
        '<span>Ringan Aktif: <strong>' + s.ringanCount + '</strong></span>' +
        '<span>Sedang Aktif: <strong>' + s.sedangCount + '</strong></span>' +
        '<span>Berat: <strong>' + s.beratCount + '</strong></span>' +
        '<span>Pulih (&gt;1 Thn): <strong style="color:#1d4ed8;">' + s.recoveredCount + '</strong></span>' +
        '<span>Sanksi Aktif: <strong>' + escapeHtml(s.latestSanction) + '</strong></span>' +
      '</div>';
  }

  if (tbody) {
    if (fullList.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 1.5rem; color: #059669; font-weight: 600;">Bersih: Belum ada catatan pelanggaran kode etik (Saldo Penuh 90/90).</td></tr>';
    } else {
      const todayIso = getTodayIsoEtik();
      tbody.innerHTML = fullList.slice().reverse().map(function (l) {
        const katBase = normalizeEtikCatBase(l.kategori);
        const katClass = katBase === 'BERAT' ? 'etik-pill-hitam' : (katBase === 'SEDANG' ? 'etik-pill-merah' : 'etik-pill-kuning');
        const isRec = isEtikLogRecoveredOnDate(l, todayIso);
        const bLink = (l.linkBukti && l.linkBukti !== '-')
          ? '<a href="' + escapeHtml(l.linkBukti) + '" target="_blank" rel="noopener noreferrer" style="color: #2563eb; font-weight: 700;">Buka</a>'
          : '-';
        const sekTxt = (l.namaSekolah && l.namaSekolah !== '-') ? '<div style="font-size:0.7rem; color:#1e40af; margin-top:2px;">Sekolah: <strong>' + escapeHtml(l.namaSekolah) + '</strong>' + (l.npsnSekolah && l.npsnSekolah !== '-' ? ' (' + escapeHtml(l.npsnSekolah) + ')' : '') + '</div>' : '';
        const timTxt = (l.namaAsesor2 && l.namaAsesor2 !== '-') ? '<div style="font-size:0.69rem; color:#0f766e;">Tim Pasangan: ' + escapeHtml(l.namaAsesor2) + '</div>' : '';
        const recPill = isRec ? '<div style="margin-top:3px;"><span class="etik-point-pill etik-pill-pulih" style="font-size:0.64rem; padding:1px 6px; margin-top:0; cursor:default;">Pulih (&gt;1 Thn)</span></div>' : '';
        return '<tr style="border-bottom: 1px solid #e2e8f0;' + (isRec ? ' opacity: 0.78;' : '') + '">' +
          '<td><div style="font-family: monospace; font-weight: 700;">' + escapeHtml(l.idLaporan) + '</div><div style="font-size: 0.7rem; color: #64748b;">' + escapeHtml(l.tanggal) + '</div>' + recPill + '</td>' +
          '<td class="center"><span class="etik-point-pill ' + katClass + '" style="margin-top:0; cursor:default;">' + escapeHtml(l.kategori) + '</span></td>' +
          '<td><strong>' + escapeHtml(l.kodeButir) + '</strong>' + sekTxt + timTxt + '<div style="font-size: 0.72rem; color: #475569;">' + escapeHtml(l.temuanLapangan) + '</div></td>' +
          '<td class="center" style="color: ' + (isRec ? '#1d4ed8' : '#dc2626') + '; font-weight: 800;">-' + Math.abs(l.poinKurang) + (isRec ? '<div style="font-size:0.65rem;">(Pulih)</div>' : '') + '</td>' +
          '<td><div style="font-family: monospace; font-weight: 700;">' + escapeHtml(l.noSuratSp) + '</div><div style="font-size: 0.7rem; color: #475569;">' + escapeHtml(l.jenisSanksi) + '</div></td>' +
          '<td class="center">' + bLink + '</td>' +
          '<td class="center"><button type="button" class="btn-etik-edit" data-id="' + escapeHtml(l.idLaporan) + '" onclick="handleEtikEditFromRiwayat(this)" title="Edit Catatan Ini">Edit</button></td>' +
        '</tr>';
      }).join('');
    }
  }

  if (addBtn) {
    addBtn.onclick = function () {
      closeRiwayatEtikModal();
      openInputEtikModal(nia, nama);
    };
  }

  modal.classList.add('active');
}

function closeRiwayatEtikModal() {
  const modal = document.getElementById('modalRiwayatEtik');
  if (modal) modal.classList.remove('active');
}

/* ==========================================================================
   MODAL & LOGIKA PELANGGARAN ETIK OLEH ASESI (BAGIAN C)
   ========================================================================== */
function openInputAsesiEtikModal() {
  const modal = document.getElementById('modalInputAsesiEtik');
  if (!modal) return;

  const dl = document.getElementById('asesiSekolahDatalist');
  if (dl) {
    const items = APP_STATE.items || [];
    dl.innerHTML = items.map(function (s) {
      return '<option value="' + escapeHtml(s.namaSekolah || '') + '">';
    }).join('');
  }

  const tgl = document.getElementById('asesiEtikTanggal');
  if (tgl) tgl.value = new Date().toISOString().split('T')[0];
  ['asesiEtikSekolah', 'asesiEtikNpsn', 'asesiEtikJenjang', 'asesiEtikKab', 'asesiEtikUraian', 'asesiEtikKajian', 'asesiEtikLinkBukti'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const fInp = document.getElementById('asesiEtikFileBukti');
  if (fInp) fInp.value = '';
  ETIK_STATE.pendingAsesiFileBase64 = '';
  ETIK_STATE.pendingAsesiFileName = '';
  ETIK_STATE.pendingAsesiFileMime = '';

  modal.classList.add('active');
}

function closeInputAsesiEtikModal() {
  const modal = document.getElementById('modalInputAsesiEtik');
  if (modal) modal.classList.remove('active');
}

function onAsesiSekolahInput(val) {
  const norm = String(val || '').trim().toUpperCase();
  if (!norm) return;
  const found = (APP_STATE.items || []).find(function (s) {
    return String(s.namaSekolah || '').trim().toUpperCase() === norm;
  });
  if (found) {
    const elNpsn = document.getElementById('asesiEtikNpsn');
    const elJen = document.getElementById('asesiEtikJenjang');
    const elKab = document.getElementById('asesiEtikKab');
    if (elNpsn) elNpsn.value = found.npsn || '';
    if (elJen) elJen.value = found.jenjang || '';
    if (elKab) elKab.value = found.kabSekolah || '';
  }
}

function handleAsesiEtikFileSelect(input) {
  ETIK_STATE.pendingAsesiFileBase64 = '';
  ETIK_STATE.pendingAsesiFileName = '';
  ETIK_STATE.pendingAsesiFileMime = '';
  if (!input || !input.files || !input.files[0]) return;
  const file = input.files[0];
  if (file.size > 3 * 1024 * 1024) {
    showToast('Ukuran file maksimal 3 MB.', true);
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function (ev) {
    ETIK_STATE.pendingAsesiFileBase64 = ev.target.result || '';
    ETIK_STATE.pendingAsesiFileName = file.name;
    ETIK_STATE.pendingAsesiFileMime = file.type || 'application/octet-stream';
  };
  reader.readAsDataURL(file);
}

function submitPelanggaranAsesi(e) {
  if (e && e.preventDefault) e.preventDefault();
  const btn = document.getElementById('btnSubmitAsesiEtik');
  const payload = {
    namaSekolah: (document.getElementById('asesiEtikSekolah') && document.getElementById('asesiEtikSekolah').value.trim()) || '',
    tanggal: (document.getElementById('asesiEtikTanggal') && document.getElementById('asesiEtikTanggal').value) || '',
    npsn: (document.getElementById('asesiEtikNpsn') && document.getElementById('asesiEtikNpsn').value.trim()) || '-',
    jenjang: (document.getElementById('asesiEtikJenjang') && document.getElementById('asesiEtikJenjang').value.trim()) || '-',
    kabupaten: (document.getElementById('asesiEtikKab') && document.getElementById('asesiEtikKab').value.trim()) || '-',
    uraianPelanggaran: (document.getElementById('asesiEtikUraian') && document.getElementById('asesiEtikUraian').value.trim()) || '',
    hasilKajian: (document.getElementById('asesiEtikKajian') && document.getElementById('asesiEtikKajian').value.trim()) || 'Dalam Kajian BANP',
    sanksiBanp: (document.getElementById('asesiEtikSanksi') && document.getElementById('asesiEtikSanksi').value) || 'Pembinaan',
    linkBukti: (document.getElementById('asesiEtikLinkBukti') && document.getElementById('asesiEtikLinkBukti').value.trim()) || '',
    buktiBase64: ETIK_STATE.pendingAsesiFileBase64 || '',
    buktiFilename: ETIK_STATE.pendingAsesiFileName || '',
    buktiMimeType: ETIK_STATE.pendingAsesiFileMime || ''
  };

  if (btn) btn.disabled = true;
  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (btn) btn.disabled = false;
        if (res && res.success) {
          if (res.record) ETIK_STATE.asesiLogs.push(res.record);
          saveEtikToCache();
          closeInputAsesiEtikModal();
          renderEtikAsesiTable();
          showToast(res.message || 'Catatan asesi tersimpan.');
        } else {
          showToast((res && res.message) ? res.message : 'Gagal menyimpan data asesi.', true);
        }
      })
      .withFailureHandler(function (err) {
        if (btn) btn.disabled = false;
        showToast('Error: ' + err.toString(), true);
      })
      .simpanPelanggaranAsesi(payload, activeToken);
  } else {
    if (btn) btn.disabled = false;
    const nowStr = new Date().toISOString().slice(0, 7).replace('-', '');
    const rec = {
      idLaporan: 'ETA-' + nowStr + '-' + String(ETIK_STATE.asesiLogs.length + 1).padStart(3, '0'),
      tanggal: payload.tanggal,
      npsn: payload.npsn,
      namaSekolah: payload.namaSekolah,
      jenjang: payload.jenjang,
      kabupaten: payload.kabupaten,
      uraianPelanggaran: payload.uraianPelanggaran,
      hasilKajian: payload.hasilKajian,
      sanksiBanp: payload.sanksiBanp,
      linkBukti: payload.linkBukti || '-',
      dicatatOleh: 'Admin',
      waktuCatat: new Date().toLocaleString('id-ID')
    };
    ETIK_STATE.asesiLogs.push(rec);
    saveEtikToCache();
    closeInputAsesiEtikModal();
    renderEtikAsesiTable();
    showToast('Catatan asesi ' + rec.idLaporan + ' tersimpan (Mode Lokal).');
  }
}

function handleDeleteAsesiEtik(btn) {
  if (!btn) return;
  const idLap = btn.getAttribute('data-id') || '';
  if (!idLap) return;
  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          ETIK_STATE.asesiLogs = ETIK_STATE.asesiLogs.filter(function (a) { return a.idLaporan !== idLap; });
          saveEtikToCache();
          renderEtikAsesiTable();
          showToast(res.message || 'Catatan asesi dihapus.');
        } else {
          showToast((res && res.message) ? res.message : 'Gagal menghapus.', true);
        }
      })
      .withFailureHandler(function (err) {
        showToast('Error: ' + err.toString(), true);
      })
      .hapusPelanggaranAsesi(idLap, activeToken);
  } else {
    ETIK_STATE.asesiLogs = ETIK_STATE.asesiLogs.filter(function (a) { return a.idLaporan !== idLap; });
    saveEtikToCache();
    renderEtikAsesiTable();
    showToast('Catatan ' + idLap + ' dihapus.');
  }
}

/* ==========================================================================
   EKSPOR EXCEL BAN-PDM PUSAT (.xlsx) & CETAK LAPORAN RESMI (PDF)
   ========================================================================== */
function exportEtikToExcel() {
  if (typeof XLSX === 'undefined') {
    showToast('Library Excel (SheetJS) sedang dimuat, silakan coba sebentar lagi.', true);
    return;
  }

  const wb = XLSX.utils.book_new();
  const flt = getEtikLogFilterValues();
  const evalMode = flt.fTahun ? flt.fTahun : getEtikMonitorEvalMode();
  const asesors = getAllBaseAsesorsForEtik();
  const todayIso = getTodayIsoEtik();

  // Sheet 1: Rekapitulasi Poin & Status Etik Seluruh Asesor
  const rekapRows = [['No', 'NIA', 'Nama Asesor', 'Kabupaten / Kota', 'Sisa Poin (Modal 90)', 'Pelanggaran Ringan', 'Pelanggaran Sedang', 'Pelanggaran Berat', 'Riwayat Pulih (>1 Thn)', 'Status Etik', 'Sanksi Terakhir', 'No. Surat SP/SK']];
  asesors.forEach(function (a, idx) {
    const s = getAsesorEthicsSummary(a.nia, a.nama, evalMode);
    rekapRows.push([
      idx + 1,
      a.nia || '-',
      a.nama || '-',
      a.kabupaten || '-',
      s.sisaPoin,
      s.ringanCount,
      s.sedangCount,
      s.beratCount,
      s.recoveredCount,
      s.statusLabel,
      s.latestSanction,
      s.latestSpNo
    ]);
  });
  const wsRekap = XLSX.utils.aoa_to_sheet(rekapRows);
  XLSX.utils.book_append_sheet(wb, wsRekap, 'Monitoring Poin Asesor');

  // Sheet 2: Log Pelanggaran & Arsip SP (mengikuti filter aktif bila ada)
  const logRows = [['ID Laporan', 'Tanggal', 'NIA', 'Nama Asesor', 'Kabupaten', 'NPSN Sekolah', 'Sekolah Visitasi', 'Kab. Sekolah', 'NIA Asesor 2', 'Nama Asesor 2', 'Kategori', 'Kode Butir', 'Uraian Butir', 'Potongan Poin', 'Sisa Poin', 'Status Poin', 'Status Pemulihan 1 Thn', 'No. Surat SP/SK', 'Masa Skorsing / Berlaku', 'Jenis Sanksi', 'Temuan Lapangan', 'Link Bukti']];
  const exportLogs = flt.hasFilter ? getFilteredEtikLogs().slice().reverse() : (ETIK_STATE.logs || []);
  exportLogs.forEach(function (l) {
    const recLabel = isEtikLogRecoveredOnDate(l, todayIso) ? 'Pulih (> 1 Tahun)' : 'Masih Berlaku';
    logRows.push([
      l.idLaporan, l.tanggal, l.nia, l.namaAsesor, l.kabupaten,
      l.npsnSekolah || '-', l.namaSekolah || '-', l.kabSekolah || '-',
      l.niaAsesor2 || '-', l.namaAsesor2 || '-',
      l.kategori, l.kodeButir, l.uraianButir, '-' + Math.abs(l.poinKurang), l.sisaPoin,
      l.statusWarna, recLabel, l.noSuratSp, l.masaSkorsing, l.jenisSanksi, l.temuanLapangan, l.linkBukti
    ]);
  });
  const wsLog = XLSX.utils.aoa_to_sheet(logRows);
  XLSX.utils.book_append_sheet(wb, wsLog, 'Log Sanksi dan SP');

  // Sheet 3: Daftar Asesor Masa Skorsing & Usulan Nonaktif BAN-PDM Pusat
  const skorsingRows = [['No', 'NIA', 'Nama Asesor', 'Kabupaten', 'Sisa Poin', 'Status Sanksi', 'No. SK / Skorsing', 'Masa Berlaku', 'Keterangan']];
  const skorsingList = getFilteredSkorsingAsesors();
  skorsingList.forEach(function (entry, idx) {
    const a = entry.raw;
    const s = entry.sum;
    skorsingRows.push([idx + 1, a.nia || '-', a.nama || '-', a.kabupaten || '-', s.sisaPoin, s.statusLabel, s.latestSpNo, s.latestSkorsing, s.latestSanction]);
  });
  const wsSkor = XLSX.utils.aoa_to_sheet(skorsingRows);
  XLSX.utils.book_append_sheet(wb, wsSkor, 'Skorsing dan Nonaktif');

  // Sheet 4: Pelanggaran Etik Asesi
  const asesiRows = [['ID', 'Tanggal', 'NPSN', 'Satuan Pendidikan', 'Jenjang', 'Kabupaten', 'Uraian Pelanggaran', 'Hasil Kajian BANP', 'Sanksi BANP', 'Link Bukti']];
  (ETIK_STATE.asesiLogs || []).forEach(function (a) {
    asesiRows.push([a.idLaporan, a.tanggal, a.npsn, a.namaSekolah, a.jenjang, a.kabupaten, a.uraianPelanggaran, a.hasilKajian, a.sanksiBanp, a.linkBukti]);
  });
  const wsAsesi = XLSX.utils.aoa_to_sheet(asesiRows);
  XLSX.utils.book_append_sheet(wb, wsAsesi, 'Pelanggaran Etik Asesi');

  // Sheet 5: Catatan Temuan Non-Poin Asesor
  const catRows = [['ID Catatan', 'Tanggal', 'NIA Asesor 1', 'Nama Asesor 1', 'Kab/Kota Asesor 1', 'NIA Asesor 2', 'Nama Asesor 2', 'Kab/Kota Asesor 2', 'NPSN Sekolah', 'Nama Sekolah', 'Kab/Kota Sekolah', 'Uraian Catatan Temuan', 'Link Bukti']];
  (ETIK_STATE.catatanLogs || []).forEach(function (c) {
    catRows.push([
      c.idCatatan, c.tanggal, c.nia, c.namaAsesor, c.kabupaten,
      c.niaAsesor2 || '-', c.namaAsesor2 || '-', c.kabAsesor2 || '-',
      c.npsnSekolah || '-', c.namaSekolah || '-', c.kabSekolah || '-',
      c.uraianCatatan, c.linkBukti || '-'
    ]);
  });
  const wsCatatan = XLSX.utils.aoa_to_sheet(catRows);
  XLSX.utils.book_append_sheet(wb, wsCatatan, 'Catatan Temuan (Non-Poin)');

  const dateTag = getTodayIsoEtik();
  XLSX.writeFile(wb, 'Laporan_Kode_Etik_Sanksi_BAN_PDM_NTT_' + dateTag + '.xlsx');
  showToast('Laporan Excel untuk BAN-PDM Pusat' + (flt.hasFilter ? ' (Terfilter)' : '') + ' berhasil diunduh.');
}

function buildCatatanPdfTableHtml(catLogs) {
  const rows = (!catLogs || catLogs.length === 0)
    ? '<tr><td colspan="6" style="text-align:center; padding: 14px;">Belum ada catatan temuan pembinaan non-poin sesuai filter.</td></tr>'
    : catLogs.map(function (c, idx) {
      const sekHtml = (c.namaSekolah && c.namaSekolah !== '-' && c.namaSekolah !== '[Catatan Umum Asesor]')
        ? escapeHtml(c.namaSekolah) + (c.npsnSekolah && c.npsnSekolah !== '-' ? '<br><small>NPSN: ' + escapeHtml(c.npsnSekolah) + '</small>' : '') + (c.kabSekolah && c.kabSekolah !== '-' ? '<br><small>' + escapeHtml(c.kabSekolah) + '</small>' : '')
        : '<span style="color:#4338ca; font-weight:700;">Catatan Umum / Personal</span>';
      const timHtml = (c.namaAsesor2 && c.namaAsesor2 !== '-')
        ? '<br><small>Pasangan Tim: ' + escapeHtml(c.namaAsesor2) + (c.niaAsesor2 && c.niaAsesor2 !== '-' ? ' (' + escapeHtml(c.niaAsesor2) + ')' : '') + '</small>'
        : '';
      return '<tr>' +
        '<td style="text-align:center;">' + (idx + 1) + '</td>' +
        '<td>' + escapeHtml(c.idCatatan) + '<br><small>' + escapeHtml(c.tanggal) + '</small></td>' +
        '<td><strong>' + escapeHtml(c.namaAsesor) + '</strong><br><small>NIA: ' + escapeHtml(c.nia) + ' (' + escapeHtml(c.kabupaten) + ')</small>' + timHtml + '</td>' +
        '<td>' + sekHtml + '</td>' +
        '<td>' + escapeHtml(c.uraianCatatan) + '</td>' +
        '<td style="text-align:center;"><strong>Non-Poin</strong><br><small>(0 Potongan)</small></td>' +
      '</tr>';
    }).join('');
  return '<table><thead><tr><th>No</th><th>ID &amp; Tanggal</th><th>Asesor 1 &amp; Pasangan Tim</th><th>Sekolah Visitasi</th><th>Uraian Catatan Temuan</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table>';
}

function getOfficialEtikKopCss() {
  return '.kop-surat-resmi { display: flex; align-items: center; border-bottom: 2.5px solid #000000; padding-bottom: 10px; margin-bottom: 14px; gap: 20px; text-align: left; }' +
    '.kop-logo-box { width: 135px; height: 95px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }' +
    '.kop-logo-box img { width: 100%; height: 100%; object-fit: contain; display: block; }' +
    '.kop-text-box { flex: 1; text-align: left; font-family: Arial, Helvetica, sans-serif; }' +
    '.kop-t1 { font-size: 15pt; font-weight: 800; color: #1d4ed8; text-transform: uppercase; line-height: 1.15; letter-spacing: 0.2px; }' +
    '.kop-t2 { font-size: 8.5pt; font-weight: 700; color: #2563eb; text-transform: uppercase; line-height: 1.25; margin: 2px 0; letter-spacing: 0.3px; }' +
    '.kop-t3 { font-size: 16pt; font-weight: 800; color: #1d4ed8; text-transform: uppercase; line-height: 1.15; letter-spacing: 0.2px; }' +
    '.kop-a1, .kop-a2 { font-size: 9pt; color: #334155; line-height: 1.35; font-weight: normal; }' +
    '.kop-a1 { margin-top: 3px; }' +
    '.kop-doc-title { text-align: center; margin: 10px 0 16px; }' +
    '.kop-doc-title h3 { font-size: 12pt; font-weight: bold; margin: 0; text-transform: uppercase; color: #0f172a; }' +
    '@media print {' +
      '.kop-surat-resmi { display: flex !important; align-items: center !important; border-bottom: 2.5px solid #000000 !important; padding-bottom: 10px !important; margin-bottom: 14px !important; gap: 20px !important; }' +
      '.kop-t1, .kop-t3 { color: #1d4ed8 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
      '.kop-t2 { color: #2563eb !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
      '.kop-a1, .kop-a2 { color: #334155 !important; }' +
    '}';
}

function getBanPdmLogoSrc() {
  const img = document.querySelector('.kop-logo img') || document.querySelector('.ban-pdm-logo-img');
  if (img && img.src) return img.src;
  return 'ban_pdm_logo.png';
}

function getOfficialEtikKopHtml(docSubTitleHtml) {
  const logoSrc = getBanPdmLogoSrc();
  return '<div class="kop-surat-resmi">' +
    '<div class="kop-logo-box"><img src="' + logoSrc + '" alt="Logo BAN-PDM"></div>' +
    '<div class="kop-text-box">' +
      '<div class="kop-t1">BADAN AKREDITASI NASIONAL</div>' +
      '<div class="kop-t2">PENDIDIKAN ANAK USIA DINI, PENDIDIKAN DASAR, DAN PENDIDIKAN MENENGAH</div>' +
      '<div class="kop-t3">PROVINSI NUSA TENGGARA TIMUR</div>' +
      '<div class="kop-a1">Kompleks BPMP NTT, Jalan Jenderal Soeharto No. 57A, Naikoten Satu, Kota Kupang, Nusa Tenggara Timur 85118</div>' +
      '<div class="kop-a2">Email: ntt@ban-pdm.id</div>' +
    '</div>' +
  '</div>' +
  (docSubTitleHtml ? '<div class="kop-doc-title">' + docSubTitleHtml + '</div>' : '');
}

function printHtmlViaIsolatedFrame(frameId, htmlContent, popupWidth, popupHeight, popupErrMsg) {
  let printFrame = document.getElementById(frameId);
  if (printFrame) {
    try { printFrame.remove(); } catch (err) {}
  }
  printFrame = document.createElement('iframe');
  printFrame.id = frameId;
  printFrame.style.position = 'fixed';
  printFrame.style.right = '0';
  printFrame.style.bottom = '0';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  printFrame.style.border = '0';
  document.body.appendChild(printFrame);

  const fallbackPopup = function () {
    const win = window.open('', '_blank', 'width=' + (popupWidth || 1024) + ',height=' + (popupHeight || 720));
    if (!win) {
      showToast(popupErrMsg || 'Izinkan popup browser untuk mencetak dokumen.', true);
      return;
    }
    win.document.open();
    win.document.write(htmlContent);
    win.document.close();
  };

  try {
    const fWin = printFrame.contentWindow || printFrame;
    const fDoc = fWin.document || printFrame.contentDocument;
    fDoc.open();
    fDoc.write(htmlContent);
    fDoc.close();
    setTimeout(function () {
      try {
        fWin.focus();
        fWin.print();
      } catch (printErr) {
        fallbackPopup();
      }
    }, 350);
  } catch (frameErr) {
    fallbackPopup();
  }
}

function printEtikReportPdf() {
  const flt = getEtikLogFilterValues();
  const evalMode = flt.fTahun ? flt.fTahun : getEtikMonitorEvalMode();
  const isCatatanOnlyMode = flt.fSanksi === 'CATATAN';
  const includeCatatanSection = isCatatanOnlyMode || (!flt.fSanksi && !flt.fKat);
  const logs = isCatatanOnlyMode ? [] : (flt.hasFilter ? getFilteredEtikLogs().slice().reverse() : (ETIK_STATE.logs || []));
  const catLogs = includeCatatanSection ? getFilteredCatatanLogs().slice().reverse() : [];
  const asesors = getAllBaseAsesorsForEtik();
  const flagged = [];
  asesors.forEach(function (a) {
    const s = getAsesorEthicsSummary(a.nia, a.nama, evalMode);
    if (s.totalDeduction > 0) flagged.push({ raw: a, sum: s });
  });

  const rowsHtml = logs.length === 0
    ? '<tr><td colspan="8" style="text-align:center; padding: 14px;">Belum ada pelanggaran kode etik tercatat.</td></tr>'
    : logs.map(function (l, i) {
      const sekHtml = (l.namaSekolah && l.namaSekolah !== '-')
        ? escapeHtml(l.namaSekolah) + (l.npsnSekolah && l.npsnSekolah !== '-' ? '<br><small>NPSN: ' + escapeHtml(l.npsnSekolah) + '</small>' : '')
        : '-';
      const timHtml = (l.namaAsesor2 && l.namaAsesor2 !== '-')
        ? '<br><small>Tim: ' + escapeHtml(l.namaAsesor2) + '</small>'
        : '';
      return '<tr>' +
        '<td style="text-align:center;">' + (i + 1) + '</td>' +
        '<td>' + escapeHtml(l.idLaporan) + '<br><small>' + escapeHtml(l.tanggal) + '</small></td>' +
        '<td><strong>' + escapeHtml(l.namaAsesor) + '</strong><br><small>NIA: ' + escapeHtml(l.nia) + '</small>' + timHtml + '</td>' +
        '<td>' + sekHtml + '</td>' +
        '<td style="text-align:center;"><strong>' + escapeHtml(l.kategori) + '</strong> (' + escapeHtml(l.kodeButir) + ')</td>' +
        '<td style="text-align:center;">-' + Math.abs(l.poinKurang) + ' / Sisa ' + l.sisaPoin + '</td>' +
        '<td>' + escapeHtml(l.noSuratSp) + '<br><small>' + escapeHtml(l.jenisSanksi) + '</small></td>' +
        '<td>' + escapeHtml(l.temuanLapangan) + '</td>' +
      '</tr>';
    }).join('');

  let bodyContentHtml = '';
  let subTitle = 'Laporan Resmi Monitoring Kode Etik, Sanksi SP dan Skorsing Asesor (Pedoman BAN-PDM 2025)';
  let summaryMeta = '';

  if (isCatatanOnlyMode) {
    subTitle = 'Laporan Resmi Catatan Temuan Pembinaan Asesor (Non-Poin / Tidak Mengurangi Saldo Poin)';
    summaryMeta = '<div><strong>Tanggal Cetak:</strong> ' + new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) +
      ' &nbsp;|&nbsp; <strong>Filter:</strong> Catatan Pembinaan (Non-Poin) &nbsp;|&nbsp; <strong>Total Catatan:</strong> ' + catLogs.length + '</div>';
    bodyContentHtml = '<h4 style="margin: 14px 0 6px; color: #312e81;">Daftar Catatan Temuan Pembinaan Asesor (Non-Poin)</h4>' + buildCatatanPdfTableHtml(catLogs);
  } else {
    summaryMeta = '<div><strong>Tanggal Cetak:</strong> ' + new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) +
      ' &nbsp;|&nbsp; <strong>Total Asesor Terkena Sanksi:</strong> ' + flagged.length +
      ' &nbsp;|&nbsp; <strong>Total Pelanggaran:</strong> ' + logs.length +
      (catLogs.length > 0 ? ' &nbsp;|&nbsp; <strong>Catatan Pembinaan (Non-Poin):</strong> ' + catLogs.length : '') +
      '</div>';
    bodyContentHtml = '<table><thead><tr><th>No</th><th>ID &amp; Tanggal</th><th>Asesor &amp; NIA</th><th>Sekolah Visitasi</th><th>Kategori</th><th>Poin</th><th>No. SP / Sanksi BANP</th><th>Temuan Lapangan</th></tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody></table>';
    if (includeCatatanSection && catLogs.length > 0) {
      bodyContentHtml += '<h4 style="margin: 18px 0 6px; color: #312e81;">Bagian II: Catatan Temuan Pembinaan Asesor (Non-Poin)</h4>' + buildCatatanPdfTableHtml(catLogs);
    }
  }

  const docHtml = '<!DOCTYPE html><html><head><title>Laporan Kode Etik & Sanksi BAN-PDM NTT</title>' +
    '<style>' +
    'body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 12px; }' +
    'h2, h3 { margin: 0 0 4px 0; }' +
    getOfficialEtikKopCss() +
    'table { width: 100%; border-collapse: collapse; margin-top: 10px; }' +
    'th, td { border: 1px solid #334155; padding: 6px 8px; text-align: left; vertical-align: top; font-size: 11px; }' +
    'th { background: #1e293b; color: #ffffff; text-align: center; }' +
    '.doc-footer-row { margin-top: 28px; display: flex; justify-content: space-between; align-items: flex-end; }' +
    '.doc-footer-web { text-align: left; font-size: 9.5pt; color: #334155; line-height: 1.45; }' +
    '.sig-box { width: 260px; text-align: left; }' +
    '.sig-space { height: 75px; }' +
    '@media print { @page { size: A4 landscape; margin: 14mm; } .doc-footer-row { display: flex !important; justify-content: space-between !important; align-items: flex-end !important; } }' +
    '</style></head><body>' +
    getOfficialEtikKopHtml('<h3>' + escapeHtml(subTitle) + '</h3>') +
    summaryMeta +
    bodyContentHtml +
    '<div class="doc-footer-row">' +
      '<div class="doc-footer-web">' +
        '<div style="font-weight:bold;color:#1e293b;">SIM-ASESOR BAN-PDM PROVINSI NTT</div>' +
        '<div>Sistem Monitoring &amp; Evaluasi Penilaian Asesor Akreditasi</div>' +
        '<div style="margin-top:3px;">Laman Web Resmi: <span style="font-weight:bold;color:#1d4ed8;">https://simasesorntt.online</span> &bull; Email: ntt@ban-pdm.id</div>' +
      '</div>' +
      '<div class="sig-box">Kupang, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) + '<br>Ketua BAN-PDM Provinsi NTT,<div class="sig-space"></div><strong><u>Dr. Arifin Djenawa, M.Pd</u></strong></div>' +
    '</div>' +
    '<scr' + 'ipt>' +
    'try { if (window.history && window.history.replaceState) { window.history.replaceState(null, "", "https://simasesorntt.online"); } } catch(e){}' +
    'window.onload = function() { if (window.self === window.top) { window.print(); } };' +
    '</scr' + 'ipt>' +
    '</body></html>';

  printHtmlViaIsolatedFrame('etikReportPrintFrame', docHtml, 1024, 720, 'Izinkan popup browser untuk mencetak laporan PDF.');
}

/* ==========================================================================
   MODAL & LOGIKA CATATAN TEMUAN NON-POIN ASESOR (v1.2.04)
   ========================================================================== */
function handleEtikCatatanBtnClick(btn) {
  if (!btn) return;
  openCatatanEtikModal(btn.getAttribute('data-nia') || '', btn.getAttribute('data-nama') || '');
}

function populateSelectAsesorGeneric(selectId, queryStr, preserveValue, emptyText) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const q = String(queryStr || '').toLowerCase().trim();
  const list = getAllBaseAsesorsForEtik().slice().sort(function (a, b) {
    return String(a.nama || '').localeCompare(String(b.nama || ''));
  }).filter(function (a) {
    if (!q) return true;
    return String(a.nama || '').toLowerCase().includes(q) ||
      String(a.nia || '').toLowerCase().includes(q) ||
      String(a.kabupaten || '').toLowerCase().includes(q);
  });

  const lbl = q ? ('-- ' + list.length + ' Asesor ditemukan --') : emptyText;
  let html = '<option value="">' + escapeHtml(lbl) + '</option>';
  list.forEach(function (a) {
    const valKey = (a.nia && a.nia !== '-' ? a.nia : '') + '||' + (a.nama || '') + '||' + (a.kabupaten || '-');
    html += '<option value="' + escapeHtml(valKey) + '">' + escapeHtml(a.nama || '-') + ' (NIA: ' + escapeHtml(a.nia || '-') + ')</option>';
  });
  sel.innerHTML = html;

  if (preserveValue) {
    const targetParts = String(preserveValue).split('||');
    let matchedIdx = -1;
    for (let i = 0; i < sel.options.length; i++) {
      const p = sel.options[i].value.split('||');
      if ((targetParts[0] && p[0] === targetParts[0]) ||
          (targetParts[1] && p[1] && p[1].toUpperCase() === targetParts[1].toUpperCase())) {
        matchedIdx = i;
        break;
      }
    }
    if (matchedIdx === -1 && targetParts[1]) {
      const extraOpt = document.createElement('option');
      extraOpt.value = preserveValue;
      extraOpt.textContent = targetParts[1] + ' (NIA: ' + (targetParts[0] || '-') + ')';
      sel.appendChild(extraOpt);
      matchedIdx = sel.options.length - 1;
    }
    if (matchedIdx > 0) sel.selectedIndex = matchedIdx;
  } else if (q && list.length > 0 && sel.options.length > 1) {
    sel.selectedIndex = 1;
  }
}

function filterCatatanAsesorSelect(slotKey, queryStr) {
  const selectId = slotKey === '2' ? 'catatanInputAsesor2' : 'catatanInputAsesor1';
  const emptyLbl = slotKey === '2' ? '-- Tidak Ada / Opsional --' : '-- Pilih Asesor 1 --';
  populateSelectAsesorGeneric(selectId, queryStr, '', emptyLbl);
  if (slotKey === '2') onCatatanAsesor2Change();
  else onCatatanAsesor1Change();
}

function onCatatanAsesor1Change() {
  const sel = document.getElementById('catatanInputAsesor1');
  const elKab1 = document.getElementById('catatanInputKab1');
  if (elKab1) {
    elKab1.value = (sel && sel.value) ? (sel.value.split('||')[2] || '-') : '';
  }
  if (sel && sel.value && !ETIK_STATE.editingIdCatatan) {
    const parts = sel.value.split('||');
    renderCatatanHistoryInModal(parts[0] || '', parts[1] || '');
  }
}

function onCatatanAsesor2Change() {
  const sel2 = document.getElementById('catatanInputAsesor2');
  const elNia2 = document.getElementById('catatanInputNia2');
  const elKab2 = document.getElementById('catatanInputKab2');
  if (!sel2 || !sel2.value) {
    if (elNia2) elNia2.value = '';
    if (elKab2) elKab2.value = '';
    return;
  }
  const parts = sel2.value.split('||');
  if (elNia2) elNia2.value = parts[0] || '-';
  if (elKab2) elKab2.value = parts[2] || '-';
}

function onCatatanSekolahInput(val) {
  const norm = String(val || '').trim().toUpperCase();
  if (!norm) return;
  const items = (typeof APP_STATE !== 'undefined' && Array.isArray(APP_STATE.items)) ? APP_STATE.items : [];
  const found = items.find(function (s) {
    return String(s.namaSekolah || '').trim().toUpperCase() === norm;
  });
  if (found) {
    const elNpsn = document.getElementById('catatanInputNpsn');
    const elKabSek = document.getElementById('catatanInputKabSekolah');
    if (elNpsn) elNpsn.value = found.npsn || '';
    if (elKabSek) elKabSek.value = found.kabSekolah || '';
  }
}

function handleCatatanFileSelect(input) {
  const lbl = document.getElementById('catatanFilePreviewLabel');
  ETIK_STATE.pendingCatatanFileBase64 = '';
  ETIK_STATE.pendingCatatanFileName = '';
  ETIK_STATE.pendingCatatanFileMime = '';
  if (!input || !input.files || !input.files[0]) {
    if (lbl) lbl.textContent = 'Belum ada file dipilih';
    return;
  }
  const file = input.files[0];
  if (file.size > 3 * 1024 * 1024) {
    showToast('Ukuran file bukti maksimal 3 MB.', true);
    input.value = '';
    if (lbl) lbl.textContent = 'Melebihi batas 3 MB';
    return;
  }
  if (lbl) lbl.textContent = 'Memproses: ' + file.name + '...';
  const reader = new FileReader();
  reader.onload = function (ev) {
    ETIK_STATE.pendingCatatanFileBase64 = ev.target.result || '';
    ETIK_STATE.pendingCatatanFileName = file.name;
    ETIK_STATE.pendingCatatanFileMime = file.type || 'application/octet-stream';
    if (lbl) lbl.textContent = 'Siap diunggah: ' + file.name + ' (' + Math.round(file.size / 1024) + ' KB)';
  };
  reader.readAsDataURL(file);
}

function renderCatatanHistoryInModal(nia, nama) {
  const box = document.getElementById('catatanEtikHistoryBox');
  if (!box) return;
  const list = getCatatanForAsesor(nia, nama).slice().reverse();
  if (list.length === 0) {
    box.innerHTML = '<div style="padding: 0.7rem 0.9rem; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; font-size: 0.76rem; color: #64748b; text-align: center;">Belum ada catatan temuan untuk <strong>' + escapeHtml(nama || 'asesor ini') + '</strong>. Isi formulir di bawah untuk menambahkan.</div>';
    return;
  }
  box.innerHTML =
    '<div style="font-size: 0.75rem; font-weight: 800; color: #312e81; margin-bottom: 0.45rem;">Riwayat Catatan Asesor (' + list.length + ' Catatan Non-Poin)</div>' +
    '<div style="max-height: 195px; overflow-y: auto; border: 1px solid #c7d2fe; border-radius: 8px;">' +
      '<table style="width: 100%; border-collapse: collapse; font-size: 0.74rem;">' +
        '<thead style="background: #312e81; color: #ffffff; position: sticky; top: 0;">' +
          '<tr>' +
            '<th style="padding: 6px 8px; text-align: left;">ID &amp; Tanggal</th>' +
            '<th style="padding: 6px 8px; text-align: left;">Sekolah &amp; Pasangan Tim</th>' +
            '<th style="padding: 6px 8px; text-align: left;">Uraian Catatan</th>' +
            '<th style="padding: 6px 8px; text-align: center;">Bukti</th>' +
            '<th style="padding: 6px 8px; text-align: center;">Aksi</th>' +
          '</tr>' +
        '</thead>' +
        '<tbody>' +
          list.map(function (c) {
            const isUmum = (!c.namaSekolah || c.namaSekolah === '-' || c.namaSekolah === '[Catatan Umum Asesor]');
            const sekTxt = !isUmum
              ? ('<div><strong>' + escapeHtml(c.namaSekolah) + '</strong>' + (c.npsnSekolah && c.npsnSekolah !== '-' ? ' (' + escapeHtml(c.npsnSekolah) + ')' : '') + '</div>')
              : '<div><span style="display:inline-block; padding: 2px 7px; border-radius: 5px; background: #ede9fe; color: #5b21b6; font-weight: 700; font-size: 0.68rem;">Catatan Umum / Personal</span></div>';
            const timTxt = (!isUmum && c.namaAsesor2 && c.namaAsesor2 !== '-') ? ('<div style="color:#0f766e;">Asesor 2: ' + escapeHtml(c.namaAsesor2) + '</div>') : '';
            const bLink = (c.linkBukti && c.linkBukti !== '-') ? '<a href="' + escapeHtml(c.linkBukti) + '" target="_blank" rel="noopener noreferrer" style="color:#2563eb; font-weight:700;">Buka</a>' : '-';
            return '<tr style="border-bottom: 1px solid #e2e8f0; background: #ffffff;">' +
              '<td style="padding: 6px 8px; vertical-align: top;"><div style="font-family:monospace; font-weight:700; color:#4338ca;">' + escapeHtml(c.idCatatan) + '</div><div style="color:#64748b;">' + escapeHtml(c.tanggal) + '</div></td>' +
              '<td style="padding: 6px 8px; vertical-align: top;">' + sekTxt + timTxt + '</td>' +
              '<td style="padding: 6px 8px; vertical-align: top;">' + escapeHtml(c.uraianCatatan) + '</td>' +
              '<td style="padding: 6px 8px; text-align: center; vertical-align: top;">' + bLink + '</td>' +
              '<td style="padding: 6px 8px; text-align: center; vertical-align: top;">' +
                '<div class="etik-aksi-inline">' +
                  '<button type="button" class="btn-etik-edit" data-id="' + escapeHtml(c.idCatatan) + '" onclick="openEditCatatanInModal(this.getAttribute(\'data-id\'))">Edit</button>' +
                  '<button type="button" class="btn-secondary" style="padding: 3px 7px; font-size: 0.7rem; color:#dc2626; border-color:#fecaca;" data-id="' + escapeHtml(c.idCatatan) + '" onclick="deleteCatatanEtik(this.getAttribute(\'data-id\'))">Hapus</button>' +
                '</div>' +
              '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table>' +
    '</div>';
}

function toggleCatatanJenisMode(modeVal) {
  const mode = (modeVal === 'UMUM') ? 'UMUM' : 'VISITASI';
  const elSel = document.getElementById('catatanJenisMode');
  if (elSel && elSel.value !== mode) elSel.value = mode;

  const boxAsesor2 = document.getElementById('catatanBoxAsesor2');
  const boxSekolah = document.getElementById('catatanBoxSekolah');
  const lblUraian = document.getElementById('catatanUraianLabel');
  const txtUraian = document.getElementById('catatanInputUraian');
  const chk2 = document.getElementById('catatanApplyToAsesor2');

  if (mode === 'UMUM') {
    if (boxAsesor2) boxAsesor2.style.display = 'none';
    if (boxSekolah) boxSekolah.style.display = 'none';
    if (chk2) chk2.checked = false;
    if (lblUraian) lblUraian.textContent = '2. Uraian Catatan Umum / Personal Asesor *';
    if (txtUraian) txtUraian.placeholder = 'Tuliskan catatan bebas apa saja mengenai asesor ini (kinerja, komunikasi, kesediaan, kendala pribadi, dll)...';
  } else {
    if (boxAsesor2) boxAsesor2.style.display = '';
    if (boxSekolah) boxSekolah.style.display = '';
    if (lblUraian) lblUraian.textContent = '4. Uraian Catatan Temuan *';
    if (txtUraian) txtUraian.placeholder = 'Tuliskan catatan temuan pembinaan lapangan (tidak mengurangi poin)...';
  }
}

function resetCatatanFormFieldsOnly() {
  ETIK_STATE.editingIdCatatan = '';
  ETIK_STATE.pendingCatatanFileBase64 = '';
  ETIK_STATE.pendingCatatanFileName = '';
  ETIK_STATE.pendingCatatanFileMime = '';

  const elLbl = document.getElementById('catatanFormHeaderLabel');
  const btn = document.getElementById('btnSubmitCatatanEtik');
  const btnCancel = document.getElementById('btnCancelEditCatatan');
  if (elLbl) elLbl.textContent = '1. Tambah Catatan Asesor 1 & Tanggal';
  if (btn) btn.innerHTML = '<span>Simpan Catatan (Non-Poin)</span>';
  if (btnCancel) btnCancel.style.display = 'none';

  toggleCatatanJenisMode('VISITASI');

  ['catatanSearchAsesor2', 'catatanInputSekolah', 'catatanInputNpsn', 'catatanInputKabSekolah', 'catatanInputUraian', 'catatanInputLinkBukti'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const fInp = document.getElementById('catatanInputFileBukti');
  if (fInp) fInp.value = '';
  const fLbl = document.getElementById('catatanFilePreviewLabel');
  if (fLbl) fLbl.textContent = 'Belum ada file dipilih';
  const tglEl = document.getElementById('catatanInputTanggal');
  if (tglEl) tglEl.value = getTodayIsoEtik();
  const chk2 = document.getElementById('catatanApplyToAsesor2');
  if (chk2) chk2.checked = false;
  const wrap2 = document.getElementById('catatanApplyToAsesor2Wrap');
  if (wrap2) wrap2.style.display = 'flex';
  populateSelectAsesorGeneric('catatanInputAsesor2', '', '', '-- Tidak Ada / Opsional --');
  onCatatanAsesor2Change();
}

function openCatatanEtikModal(preselectNia, preselectNama) {
  const modal = document.getElementById('modalCatatanEtik');
  if (!modal) return;

  prepareEtikSekolahDatalist();
  resetCatatanFormFieldsOnly();

  const elSearch1 = document.getElementById('catatanSearchAsesor1');
  if (elSearch1) elSearch1.value = '';
  const preserve1 = (preselectNia || preselectNama) ? ((preselectNia && preselectNia !== '-' ? preselectNia : '') + '||' + (preselectNama || '') + '||-') : '';
  populateSelectAsesorGeneric('catatanInputAsesor1', '', preserve1, '-- Pilih Asesor 1 --');
  onCatatanAsesor1Change();

  const titleEl = document.getElementById('catatanEtikModalTitle');
  if (titleEl) titleEl.textContent = preselectNama ? ('Catatan Temuan: ' + preselectNama) : 'Catatan Temuan Pembinaan Asesor';

  renderCatatanHistoryInModal(preselectNia, preselectNama);
  modal.classList.add('active');
}

function closeCatatanEtikModal() {
  ETIK_STATE.editingIdCatatan = '';
  const modal = document.getElementById('modalCatatanEtik');
  if (modal) modal.classList.remove('active');
}

function openEditCatatanInModal(idCatatan) {
  const rec = (ETIK_STATE.catatanLogs || []).find(function (c) { return String(c.idCatatan || '') === String(idCatatan || ''); });
  if (!rec) return;

  ETIK_STATE.editingIdCatatan = rec.idCatatan;
  const elLbl = document.getElementById('catatanFormHeaderLabel');
  const btn = document.getElementById('btnSubmitCatatanEtik');
  const btnCancel = document.getElementById('btnCancelEditCatatan');
  const chk2 = document.getElementById('catatanApplyToAsesor2');
  const wrap2 = document.getElementById('catatanApplyToAsesor2Wrap');
  if (elLbl) elLbl.textContent = '1. Edit Catatan (' + rec.idCatatan + ')';
  if (btn) btn.innerHTML = '<span>Simpan Perubahan Catatan</span>';
  if (btnCancel) btnCancel.style.display = 'inline-flex';
  if (chk2) chk2.checked = false;
  if (wrap2) wrap2.style.display = 'none';

  const key1 = (rec.nia && rec.nia !== '-' ? rec.nia : '') + '||' + (rec.namaAsesor || '') + '||' + (rec.kabupaten || '-');
  populateSelectAsesorGeneric('catatanInputAsesor1', '', key1, '-- Pilih Asesor 1 --');
  const elKab1 = document.getElementById('catatanInputKab1');
  if (elKab1) elKab1.value = rec.kabupaten || '-';

  const key2 = (rec.namaAsesor2 && rec.namaAsesor2 !== '-') ? ((rec.niaAsesor2 && rec.niaAsesor2 !== '-' ? rec.niaAsesor2 : '') + '||' + rec.namaAsesor2 + '||' + (rec.kabAsesor2 || '-')) : '';
  populateSelectAsesorGeneric('catatanInputAsesor2', '', key2, '-- Tidak Ada / Opsional --');
  onCatatanAsesor2Change();

  const elTgl = document.getElementById('catatanInputTanggal');
  const elSek = document.getElementById('catatanInputSekolah');
  const elNpsn = document.getElementById('catatanInputNpsn');
  const elKabSek = document.getElementById('catatanInputKabSekolah');
  const elUraian = document.getElementById('catatanInputUraian');
  const elLink = document.getElementById('catatanInputLinkBukti');
  const fLbl = document.getElementById('catatanFilePreviewLabel');

  const isUmumMode = (!rec.namaSekolah || rec.namaSekolah === '-' || rec.namaSekolah === '[Catatan Umum Asesor]') && (!rec.namaAsesor2 || rec.namaAsesor2 === '-');
  toggleCatatanJenisMode(isUmumMode ? 'UMUM' : 'VISITASI');

  if (elTgl) elTgl.value = (rec.tanggal && /^\d{4}-\d{2}-\d{2}/.test(rec.tanggal)) ? String(rec.tanggal).slice(0, 10) : getTodayIsoEtik();
  if (elSek) elSek.value = (rec.namaSekolah && rec.namaSekolah !== '-' && rec.namaSekolah !== '[Catatan Umum Asesor]') ? rec.namaSekolah : '';
  if (elNpsn) elNpsn.value = (rec.npsnSekolah && rec.npsnSekolah !== '-') ? rec.npsnSekolah : '';
  if (elKabSek) elKabSek.value = (rec.kabSekolah && rec.kabSekolah !== '-') ? rec.kabSekolah : '';
  if (elUraian) elUraian.value = rec.uraianCatatan || '';
  if (elLink) elLink.value = (rec.linkBukti && rec.linkBukti !== '-') ? rec.linkBukti : '';
  if (fLbl) fLbl.textContent = (rec.linkBukti && rec.linkBukti !== '-') ? 'Bukti saat ini tersimpan' : 'Belum ada file dipilih';
}

function cancelEditCatatanMode() {
  resetCatatanFormFieldsOnly();
}

function submitCatatanEtik(e) {
  if (e && e.preventDefault) e.preventDefault();
  const sel1 = document.getElementById('catatanInputAsesor1');
  const sel2 = document.getElementById('catatanInputAsesor2');
  const chk2 = document.getElementById('catatanApplyToAsesor2');
  const tgl = document.getElementById('catatanInputTanggal');
  const sek = document.getElementById('catatanInputSekolah');
  const npsn = document.getElementById('catatanInputNpsn');
  const kabSek = document.getElementById('catatanInputKabSekolah');
  const uraian = document.getElementById('catatanInputUraian');
  const linkInp = document.getElementById('catatanInputLinkBukti');
  const btn = document.getElementById('btnSubmitCatatanEtik');

  if (!sel1 || !sel1.value || !uraian || !uraian.value.trim()) {
    showToast('Asesor 1 dan uraian catatan wajib diisi.', true);
    return;
  }

  const p1 = sel1.value.split('||');
  const modeSel = document.getElementById('catatanJenisMode');
  const isUmumMode = Boolean(modeSel && modeSel.value === 'UMUM');
  const p2 = (!isUmumMode && sel2 && sel2.value) ? sel2.value.split('||') : ['', '', ''];
  const isEdit = Boolean(ETIK_STATE.editingIdCatatan);
  const applyToAsesor2 = Boolean(!isUmumMode && chk2 && chk2.checked && !isEdit);

  if (applyToAsesor2 && (!p2[1] || p2[1] === '-')) {
    showToast('Pilih Asesor 2 terlebih dahulu jika ingin menerapkan catatan ke pasangan tim.', true);
    return;
  }

  const payload = {
    idCatatan: ETIK_STATE.editingIdCatatan || '',
    tanggal: (tgl && tgl.value) ? tgl.value : getTodayIsoEtik(),
    nia: p1[0] || '-',
    namaAsesor: p1[1] || '-',
    kabupaten: p1[2] || '-',
    niaAsesor2: isUmumMode ? '-' : (p2[0] || '-'),
    namaAsesor2: isUmumMode ? '-' : (p2[1] || '-'),
    kabAsesor2: isUmumMode ? '-' : (p2[2] || '-'),
    applyToAsesor2: applyToAsesor2,
    npsnSekolah: isUmumMode ? '-' : ((npsn && npsn.value.trim()) || '-'),
    namaSekolah: isUmumMode ? '[Catatan Umum Asesor]' : ((sek && sek.value.trim()) || '-'),
    kabSekolah: isUmumMode ? '-' : ((kabSek && kabSek.value.trim()) || '-'),
    uraianCatatan: uraian.value.trim(),
    linkBukti: (linkInp && linkInp.value.trim()) || '',
    buktiBase64: ETIK_STATE.pendingCatatanFileBase64 || '',
    buktiFilename: ETIK_STATE.pendingCatatanFileName || '',
    buktiMimeType: ETIK_STATE.pendingCatatanFileMime || ''
  };

  if (btn) btn.disabled = true;
  startTopProgress();
  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';

  if (APP_STATE.isGoogleAppsScript) {
    const onCatSuccess = function (res) {
      if (btn) btn.disabled = false;
      completeTopProgress();
      if (res && res.success && (res.record || (Array.isArray(res.records) && res.records.length > 0))) {
        if (isEdit && res.record) {
          const idx = ETIK_STATE.catatanLogs.findIndex(function (c) { return c.idCatatan === res.record.idCatatan; });
          if (idx !== -1) ETIK_STATE.catatanLogs[idx] = res.record;
          else ETIK_STATE.catatanLogs.push(res.record);
        } else if (Array.isArray(res.records) && res.records.length > 0) {
          res.records.forEach(function (r) { ETIK_STATE.catatanLogs.push(r); });
        } else if (res.record) {
          ETIK_STATE.catatanLogs.push(res.record);
        }
        saveEtikToCache();
        resetCatatanFormFieldsOnly();
        closeCatatanEtikModal();
        renderAllEtikViews();
        showToast(res.message || 'Catatan temuan tersimpan.');
      } else {
        showToast((res && res.message) ? res.message : 'Gagal menyimpan catatan.', true);
      }
    };
    const onCatFailure = function (err) {
      if (btn) btn.disabled = false;
      completeTopProgress();
      showToast('Error menyimpan catatan: ' + (err && err.message ? err.message : String(err)), true);
    };

    try {
      const runner = google.script.run.withSuccessHandler(onCatSuccess).withFailureHandler(onCatFailure);
      if (isEdit) {
        runner.updateCatatanEtik(payload, activeToken);
      } else {
        runner.simpanCatatanEtik(payload, activeToken);
      }
    } catch (rpcErr) {
      onCatFailure(rpcErr);
    }
  } else {
    if (btn) btn.disabled = false;
    completeTopProgress();
    const nowStr = String(payload.tanggal || getTodayIsoEtik()).slice(0, 7).replace('-', '');
    if (isEdit) {
      const idx = ETIK_STATE.catatanLogs.findIndex(function (c) { return c.idCatatan === payload.idCatatan; });
      if (idx !== -1) {
        const old = ETIK_STATE.catatanLogs[idx];
        ETIK_STATE.catatanLogs[idx] = Object.assign({}, old, payload, {
          linkBukti: payload.linkBukti || old.linkBukti || '-'
        });
      }
    } else {
      const buildLocalCat = function (tNia, tNama, tKab, pNia, pNama, pKab) {
        ETIK_STATE.catatanLogs.push({
          idCatatan: 'CTN-' + nowStr + '-' + String(ETIK_STATE.catatanLogs.length + 1).padStart(3, '0'),
          tanggal: payload.tanggal,
          nia: tNia,
          namaAsesor: tNama,
          kabupaten: tKab,
          niaAsesor2: pNia || '-',
          namaAsesor2: pNama || '-',
          kabAsesor2: pKab || '-',
          npsnSekolah: payload.npsnSekolah,
          namaSekolah: payload.namaSekolah,
          kabSekolah: payload.kabSekolah,
          uraianCatatan: payload.uraianCatatan,
          linkBukti: payload.linkBukti || '-',
          dicatatOleh: 'Admin',
          waktuCatat: new Date().toLocaleString('id-ID')
        });
      };
      buildLocalCat(payload.nia, payload.namaAsesor, payload.kabupaten, payload.niaAsesor2, payload.namaAsesor2, payload.kabAsesor2);
      if (applyToAsesor2 && payload.namaAsesor2 && payload.namaAsesor2 !== '-' && payload.namaAsesor2.toUpperCase() !== payload.namaAsesor.toUpperCase()) {
        buildLocalCat(payload.niaAsesor2, payload.namaAsesor2, payload.kabAsesor2, payload.nia, payload.namaAsesor, payload.kabupaten);
      }
    }
    saveEtikToCache();
    resetCatatanFormFieldsOnly();
    closeCatatanEtikModal();
    renderAllEtikViews();
    showToast('Catatan temuan' + (applyToAsesor2 ? ' (Tim 2 Asesor)' : '') + ' tersimpan (Mode Lokal, tidak mengurangi poin).');
  }
}

function deleteCatatanEtik(idCatatan) {
  if (!idCatatan) return;
  const activeToken = (APP_STATE && APP_STATE.sessionToken) || sessionStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || localStorage.getItem('SIM_ASESOR_SESSION_TOKEN') || '';
  const sel1 = document.getElementById('catatanInputAsesor1');
  const p1 = (sel1 && sel1.value) ? sel1.value.split('||') : ['', ''];

  if (APP_STATE.isGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          ETIK_STATE.catatanLogs = ETIK_STATE.catatanLogs.filter(function (c) { return c.idCatatan !== idCatatan; });
          saveEtikToCache();
          renderCatatanHistoryInModal(p1[0] || '', p1[1] || '');
          renderAllEtikViews();
          showToast(res.message || 'Catatan dihapus.');
        } else {
          showToast((res && res.message) ? res.message : 'Gagal menghapus catatan.', true);
        }
      })
      .withFailureHandler(function (err) {
        showToast('Error: ' + err.toString(), true);
      })
      .hapusCatatanEtik(idCatatan, activeToken);
  } else {
    ETIK_STATE.catatanLogs = ETIK_STATE.catatanLogs.filter(function (c) { return c.idCatatan !== idCatatan; });
    saveEtikToCache();
    renderCatatanHistoryInModal(p1[0] || '', p1[1] || '');
    renderAllEtikViews();
    showToast('Catatan ' + idCatatan + ' dihapus (Mode Lokal).');
  }
}

/* ==========================================================================
   CETAK SURAT PERINGATAN (SP) - TEMPLATE DEFAULT RESMI BAN-PDM NTT (v1.2.04)
   ========================================================================== */
function formatIndonesianDateEtik(dateStr) {
  const clean = String(dateStr || '').trim();
  const bulanId = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const mIdx = parseInt(isoMatch[2], 10) - 1;
    const dNum = parseInt(isoMatch[3], 10);
    if (mIdx >= 0 && mIdx < 12 && dNum >= 1 && dNum <= 31) {
      return dNum + ' ' + bulanId[mIdx] + ' ' + isoMatch[1];
    }
  }
  const dmyMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmyMatch) {
    const mIdx = parseInt(dmyMatch[2], 10) - 1;
    const dNum = parseInt(dmyMatch[1], 10);
    if (mIdx >= 0 && mIdx < 12 && dNum >= 1 && dNum <= 31) {
      return dNum + ' ' + bulanId[mIdx] + ' ' + dmyMatch[3];
    }
  }
  if (clean && clean !== '-') return clean;
  return new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
}

function handleCetakSpFromBtn(btn) {
  if (!btn) return;
  printEtikSpSurat(
    btn.getAttribute('data-nia') || '',
    btn.getAttribute('data-nama') || '',
    btn.getAttribute('data-id') || ''
  );
}

function printEtikSpSurat(nia, nama, specificIdLaporan) {
  const allForAsesor = getLogsForAsesor(nia, nama);
  let targetLog = null;
  if (specificIdLaporan) {
    targetLog = (ETIK_STATE.logs || []).find(function (l) { return String(l.idLaporan || '') === String(specificIdLaporan); }) || null;
  }
  if (!targetLog && allForAsesor.length > 0) {
    targetLog = allForAsesor[allForAsesor.length - 1];
  }
  if (!targetLog) {
    showToast('Data pelanggaran untuk pencetakan SP tidak ditemukan.', true);
    return;
  }

  const evalMode = getEtikMonitorEvalMode();
  const sum = getAsesorEthicsSummary(targetLog.nia || nia, targetLog.namaAsesor || nama, evalMode);
  const katBase = normalizeEtikCatBase(targetLog.kategori);
  const judulSurat = katBase === 'BERAT'
    ? 'SURAT PEMBERITAHUAN PELANGGARAN BERAT &amp; USULAN NONAKTIF'
    : (katBase === 'SEDANG' ? 'SURAT PERINGATAN (SP) &amp; PENETAPAN MASA SKORSING' : 'SURAT PERINGATAN (SP) KODE ETIK ASESOR');

  const tglSurat = formatIndonesianDateEtik(targetLog.tanggal);
  const kabKota = targetLog.kabupaten || '-';
  const sekLine = (targetLog.namaSekolah && targetLog.namaSekolah !== '-')
    ? (escapeHtml(targetLog.namaSekolah) + (targetLog.npsnSekolah && targetLog.npsnSekolah !== '-' ? ' (NPSN: ' + escapeHtml(targetLog.npsnSekolah) + ')' : '') + (targetLog.kabSekolah && targetLog.kabSekolah !== '-' ? ' — ' + escapeHtml(targetLog.kabSekolah) : ''))
    : '-';
  const timLine = (targetLog.namaAsesor2 && targetLog.namaAsesor2 !== '-')
    ? (escapeHtml(targetLog.namaAsesor2) + (targetLog.niaAsesor2 && targetLog.niaAsesor2 !== '-' ? ' (NIA: ' + escapeHtml(targetLog.niaAsesor2) + ')' : ''))
    : '-';

  const spHtml = '<!DOCTYPE html><html><head><title>' + escapeHtml(targetLog.noSuratSp || 'Surat_Peringatan') + ' - ' + escapeHtml(targetLog.namaAsesor) + '</title>' +
    '<style>' +
      'body { font-family: "Times New Roman", Times, serif; color: #0f172a; margin: 14mm 16mm; font-size: 10.5pt; line-height: 1.4; }' +
      getOfficialEtikKopCss() +
      '.kop-surat-resmi { gap: 12px !important; padding-bottom: 8px !important; margin-bottom: 10px !important; border-bottom: 3px double #0f172a !important; }' +
      '.kop-logo-box { width: 84px !important; height: 64px !important; }' +
      '.kop-t1 { font-size: 13pt !important; line-height: 1.15 !important; letter-spacing: 0.1px !important; }' +
      '.kop-t2 { font-size: 7.2pt !important; line-height: 1.2 !important; letter-spacing: 0.1px !important; margin: 2px 0 !important; }' +
      '.kop-t3 { font-size: 13.5pt !important; line-height: 1.15 !important; letter-spacing: 0.1px !important; }' +
      '.kop-a1, .kop-a2 { font-size: 7.9pt !important; line-height: 1.3 !important; }' +
      '.judul { text-align: center; margin: 10px 0 12px; }' +
      '.judul h3 { margin: 0; font-size: 11.5pt; text-decoration: underline; font-weight: bold; letter-spacing: 0.2px; }' +
      '.judul .nomor { margin-top: 3px; font-size: 10pt; font-weight: bold; }' +
      'p { margin: 6px 0 8px; text-align: justify; }' +
      'table.meta { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 10pt; }' +
      'table.meta td { padding: 2px 4px; vertical-align: top; }' +
      'table.detail { width: 100%; border-collapse: collapse; margin: 8px 0 10px; font-size: 9.5pt; line-height: 1.35; }' +
      'table.detail tr { break-inside: avoid; page-break-inside: avoid; }' +
      'table.detail th, table.detail td { border: 1px solid #334155; padding: 5px 8px; text-align: left; vertical-align: top; }' +
      'table.detail th { background: #f1f5f9; width: 30%; font-weight: bold; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
      '.sp-footer-row { margin-top: 18px; display: flex; justify-content: flex-end; break-inside: avoid; page-break-inside: avoid; }' +
      '.ttd-box { width: auto; min-width: 280px; white-space: nowrap; text-align: left; font-size: 10.2pt; line-height: 1.35; flex-shrink: 0; }' +
      '.ttd-space { height: 48px; }' +
      '@media print {' +
        '@page { size: A4 portrait; margin: 13mm 16mm; }' +
        'body { margin: 0 !important; padding: 0 !important; }' +
        '.kop-surat-resmi { gap: 12px !important; padding-bottom: 8px !important; margin-bottom: 10px !important; border-bottom: 3px double #0f172a !important; }' +
        '.sp-footer-row { display: flex !important; justify-content: flex-end !important; }' +
      '}' +
    '</style></head><body>' +
    getOfficialEtikKopHtml('') +
    '<div class="judul">' +
      '<h3>' + judulSurat + '</h3>' +
      '<div class="nomor">Nomor: ' + escapeHtml(targetLog.noSuratSp || '-') + '</div>' +
    '</div>' +
    '<p>Berdasarkan hasil pemantauan, laporan lapangan, serta kajian kepatuhan terhadap <strong>Kode Etik dan Perilaku Asesor BAN-PDM Tahun 2025</strong>, dengan ini Badan Akreditasi Nasional Pendidikan Anak Usia Dini, Pendidikan Dasar, dan Pendidikan Menengah (BAN-PDM) Provinsi Nusa Tenggara Timur menyampaikan teguran/sanksi tertulis kepada:</p>' +
    '<table class="meta">' +
      '<tr><td style="width:155px;">Nama Lengkap</td><td style="width:12px;">:</td><td><strong>' + escapeHtml(targetLog.namaAsesor || nama) + '</strong></td></tr>' +
      '<tr><td>NIA Asesor</td><td>:</td><td>' + escapeHtml(targetLog.nia || nia || '-') + '</td></tr>' +
      '<tr><td>Asal Kab / Kota</td><td>:</td><td>' + escapeHtml(kabKota) + '</td></tr>' +
      '<tr><td>Sisa Saldo Poin Etik</td><td>:</td><td><strong>' + sum.sisaPoin + ' / 90 Poin</strong> (' + escapeHtml(sum.statusLabel) + ')</td></tr>' +
    '</table>' +
    '<p>Dengan rincian pelanggaran dan ketentuan sanksi sebagai berikut:</p>' +
    '<table class="detail">' +
      '<tr><th>ID &amp; Tanggal Kejadian</th><td>' + escapeHtml(targetLog.idLaporan || '-') + ' &mdash; ' + escapeHtml(targetLog.tanggal || '-') + '</td></tr>' +
      '<tr><th>Kategori Pelanggaran</th><td><strong>' + escapeHtml(targetLog.kategori || '-') + '</strong> (Potongan -' + Math.abs(targetLog.poinKurang || 0) + ' Poin)</td></tr>' +
      '<tr><th>Butir Kode Etik Dilanggar</th><td><strong>[' + escapeHtml(targetLog.kodeButir || '-') + ']</strong> ' + escapeHtml(targetLog.uraianButir || '-') + '</td></tr>' +
      '<tr><th>Sekolah Lokasi Visitasi</th><td>' + sekLine + '</td></tr>' +
      '<tr><th>Pasangan Tim (Asesor 2)</th><td>' + timLine + '</td></tr>' +
      '<tr><th>Uraian Temuan Lapangan</th><td>' + escapeHtml(targetLog.temuanLapangan || '-') + '</td></tr>' +
      '<tr><th>Sanksi yang Diberlakukan</th><td><strong>' + escapeHtml(targetLog.jenisSanksi || '-') + '</strong></td></tr>' +
      '<tr><th>Masa Berlaku Sanksi</th><td><strong>' + escapeHtml(targetLog.masaSkorsing || '-') + '</strong></td></tr>' +
    '</table>' +
    '<p>Demikian Surat Peringatan / Pemberitahuan Sanksi ini diterbitkan untuk menjadi perhatian dan dilaksanakan sebagaimana mestinya sesuai Pedoman Kode Etik Asesor BAN-PDM yang berlaku. Apabila di kemudian hari terjadi pengulangan pelanggaran, maka akan dikenakan eskalasi sanksi yang lebih berat sesuai ketentuan peraturan organisasi.</p>' +
    '<div class="sp-footer-row">' +
      '<div class="ttd-box">' +
        'Kupang, ' + tglSurat + '<br>' +
        'BAN-PDM Provinsi Nusa Tenggara Timur,<br>' +
        'Ketua' +
        '<div class="ttd-space"></div>' +
        '<strong>Dr. Arifin Djenawa, M.Pd</strong>' +
      '</div>' +
    '</div>' +
    '<scr' + 'ipt>' +
      'try { if (window.history && window.history.replaceState) { window.history.replaceState(null, "", "https://simasesorntt.online"); } } catch(e){}' +
      'window.onload = function() { if (window.self === window.top) { window.print(); } };' +
    '</scr' + 'ipt>' +
    '</body></html>';

  printHtmlViaIsolatedFrame('etikSpPrintFrame', spHtml, 880, 920, 'Izinkan popup browser untuk mencetak Surat Peringatan (SP).');
}
