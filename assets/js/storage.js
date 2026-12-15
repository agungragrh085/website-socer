window.StorageService = {
  load() {
    try {
      const m = localStorage.getItem(CONFIG.STORAGE_KEYS.MATCHES);
      const b = localStorage.getItem(CONFIG.STORAGE_KEYS.BRACKET);
      const f = localStorage.getItem(CONFIG.STORAGE_KEYS.FAVORITES);
      const session = sessionStorage.getItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);

      APP_STATE.matchesData = m ? Utils.safeJsonParse(m, {}) : Matches.getDefaultMatches();
      APP_STATE.bracketData = b ? Utils.safeJsonParse(b, []) : Bracket.getDefaultBracket();
      APP_STATE.favorites = f ? Utils.safeJsonParse(f, []) : [];
      APP_STATE.isAdmin = session === 'true';
    } catch (err) {
      console.error('[Storage] Gagal memuat:', err);
      APP_STATE.matchesData = Matches.getDefaultMatches();
      APP_STATE.bracketData = Bracket.getDefaultBracket();
      APP_STATE.favorites = [];
      APP_STATE.isAdmin = false;
    }

    if (APP_STATE.isAdmin) {
      document.body.classList.add('is-admin');
    }
  },

  save() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.MATCHES, JSON.stringify(APP_STATE.matchesData));
      localStorage.setItem(CONFIG.STORAGE_KEYS.BRACKET, JSON.stringify(APP_STATE.bracketData));
      localStorage.setItem(CONFIG.STORAGE_KEYS.FAVORITES, JSON.stringify(APP_STATE.favorites));
    } catch (err) {
      console.warn('[Storage] Gagal menyimpan:', err);
      alert('Gagal menyimpan data: penyimpanan browser penuh. Coba hapus logo/gambar besar.');
    }
  },

  saveSession() {
    try {
      if (APP_STATE.isAdmin) {
        sessionStorage.setItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION, 'true');
      } else {
        sessionStorage.removeItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);
      }
    } catch (err) {
      console.warn('[Storage] Gagal simpan sesi:', err);
    }
  }
};
