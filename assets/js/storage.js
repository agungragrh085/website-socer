window.StorageService = {
  load() {
    try {
      const m = localStorage.getItem(CONFIG.STORAGE_KEYS.MATCHES);
      const b = localStorage.getItem(CONFIG.STORAGE_KEYS.BRACKET);
      APP_STATE.matchesData = m ? Utils.safeJsonParse(m, {}) : Matches.getDefaultMatches();
      APP_STATE.bracketData = b ? Utils.safeJsonParse(b, []) : Bracket.getDefaultBracket();
    } catch (err) {
      console.error('[Storage] Gagal memuat:', err);
      APP_STATE.matchesData = Matches.getDefaultMatches();
      APP_STATE.bracketData = Bracket.getDefaultBracket();
    }
  },

  save() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.MATCHES, JSON.stringify(APP_STATE.matchesData));
      localStorage.setItem(CONFIG.STORAGE_KEYS.BRACKET, JSON.stringify(APP_STATE.bracketData));
    } catch (err) {
      console.warn('[Storage] Gagal menyimpan (kuota penuh?):', err);
      alert('Gagal menyimpan data: penyimpanan browser penuh. Coba hapus logo/gambar besar.');
    }
  }
};