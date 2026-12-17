window.StorageService = {
  load() {
    try {
      const m = localStorage.getItem(CONFIG.STORAGE_KEYS.MATCHES);
      const b = localStorage.getItem(CONFIG.STORAGE_KEYS.BRACKET);
      const f = localStorage.getItem(CONFIG.STORAGE_KEYS.FAVORITES);
      const ui = localStorage.getItem('unwahas_ui_state_v1');
      const admin = localStorage.getItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);

      APP_STATE.matchesData = m ? Utils.safeJsonParse(m, {}) : Matches.getDefaultMatches();
      APP_STATE.bracketData = b ? Utils.safeJsonParse(b, []) : Bracket.getDefaultBracket();
      APP_STATE.favorites = f ? Utils.safeJsonParse(f, []) : [];
      APP_STATE.uiState = ui ? Utils.safeJsonParse(ui, {}) : {};
      APP_STATE.isAdmin = admin === 'true';

      // Perbaiki data formasi lama yang tumpang tindih (Tim A y <= 50 atau Tim B y >= 50)
      Object.keys(APP_STATE.matchesData).forEach(id => {
        const match = APP_STATE.matchesData[id];
        const isBroken = !match.formation ||
          !Array.isArray(match.formation.A) ||
          !Array.isArray(match.formation.B) ||
          match.formation.A.some(p => p.y <= 50) ||
          match.formation.B.some(p => p.y >= 50);

        if (isBroken) {
          const fresh = Pitch.getDefaultFormation(match.category || 'sepakbola');
          // Coba pertahankan nama lama kalau jumlahnya pas
          if (match.formation && Array.isArray(match.formation.A) && match.formation.A.length === fresh.A.length) {
            fresh.A.forEach((p, i) => { if (match.formation.A[i].name) p.name = match.formation.A[i].name; });
          }
          if (match.formation && Array.isArray(match.formation.B) && match.formation.B.length === fresh.B.length) {
            fresh.B.forEach((p, i) => { if (match.formation.B[i].name) p.name = match.formation.B[i].name; });
          }
          match.formation = fresh;
        }
      });

      StorageService.save();
    } catch (err) {
      console.error('[Storage] Gagal memuat:', err);
      APP_STATE.matchesData = Matches.getDefaultMatches();
      APP_STATE.bracketData = Bracket.getDefaultBracket();
      APP_STATE.favorites = [];
      APP_STATE.isAdmin = false;
    }

    if (APP_STATE.isAdmin) document.body.classList.add('is-admin');
  },

  save() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.MATCHES, JSON.stringify(APP_STATE.matchesData));
      localStorage.setItem(CONFIG.STORAGE_KEYS.BRACKET, JSON.stringify(APP_STATE.bracketData));
      localStorage.setItem(CONFIG.STORAGE_KEYS.FAVORITES, JSON.stringify(APP_STATE.favorites));
      localStorage.setItem('unwahas_ui_state_v1', JSON.stringify({
        page: APP_STATE.activePage || 'landing',
        category: APP_STATE.currentCategory || 'live',
        currentMatchId: APP_STATE.currentMatchId || null
      }));
    } catch (err) {
      console.warn('[Storage] Gagal menyimpan:', err);
    }
  },

  saveSession() {
    try {
      if (APP_STATE.isAdmin) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION, 'true');
      } else {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);
      }
    } catch (err) {
      console.warn('[Storage] Gagal simpan sesi:', err);
    }
  }
};
