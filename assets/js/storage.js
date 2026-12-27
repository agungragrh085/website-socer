window.StorageService = {
  getCustomTrophyKey() {
    return (CONFIG.STORAGE_KEYS && CONFIG.STORAGE_KEYS.CUSTOM_TROPHY) || 'unwahas_custom_trophy_v1';
  },

  load() {
    try {
      const rawMatches = localStorage.getItem(CONFIG.STORAGE_KEYS.MATCHES);
      const rawBracket = localStorage.getItem(CONFIG.STORAGE_KEYS.BRACKET);
      const rawFav = localStorage.getItem(CONFIG.STORAGE_KEYS.FAVORITES);
      const rawUi = localStorage.getItem('unwahas_ui_state_v1');
      const adminSession = sessionStorage.getItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);

      APP_STATE.matchesData = rawMatches !== null
        ? Utils.safeJsonParse(rawMatches, {})
        : Matches.getDefaultMatches();

      APP_STATE.bracketData = rawBracket !== null
        ? Utils.safeJsonParse(rawBracket, [])
        : [];

      APP_STATE.favorites = rawFav !== null
        ? Utils.safeJsonParse(rawFav, [])
        : [];

      APP_STATE.customTrophy = localStorage.getItem(StorageService.getCustomTrophyKey()) || null;

      APP_STATE.uiState = rawUi !== null
        ? Utils.safeJsonParse(rawUi, {})
        : {};

      APP_STATE.isAdmin = adminSession === 'true';

      if (!APP_STATE.matchesData || typeof APP_STATE.matchesData !== 'object') {
        APP_STATE.matchesData = {};
      }
      if (!Array.isArray(APP_STATE.bracketData)) {
        APP_STATE.bracketData = [];
      }

      // Bersihkan data dummy Piala Dunia / Futsal default lama
      delete APP_STATE.matchesData['m_default'];
      delete APP_STATE.matchesData['m_futsal_default'];

      const dummyBracketIds = [
        'g1', 'g2', 'r16a', 'r16b', 'qf1', 'qf2', 'sf1', 'sf2', 'f1',
        'mnode_m_default', 'mnode_m_futsal_default'
      ];

      APP_STATE.bracketData = APP_STATE.bracketData.filter(n =>
        !dummyBracketIds.includes(n.id) &&
        n.matchId !== 'm_default' &&
        n.matchId !== 'm_futsal_default'
      );

      // Migrasi piala lama berbasis Piala Dunia ke piala default/custom baru
      Object.keys(APP_STATE.matchesData).forEach(id => {
        const m = APP_STATE.matchesData[id];
        if (!m) return;

        if (m.trophyImg && m.trophyImg.includes('2022_FIFA_World_Cup')) {
          m.trophyImg = '';
        }
        if (m.compLogo && m.compLogo.includes('2022_FIFA_World_Cup')) {
          m.compLogo = '';
        }

        const cat = m.category || 'sepakbola';
        if (!m.formation || !Array.isArray(m.formation.A) || !Array.isArray(m.formation.B) ||
            (m.formation.A.length === 0 && m.formation.B.length === 0)) {
          m.formation = Pitch.getDefaultFormation(cat);
        }
      });

      APP_STATE.bracketData.forEach(n => {
        if (!n.id) n.id = 'b_' + Math.random().toString(36).slice(2, 8);
        if (typeof n.x !== 'number') n.x = 30;
        if (typeof n.y !== 'number') n.y = 50;
        if (!Array.isArray(n.links)) n.links = [];
        if (typeof n.scoreA !== 'number') n.scoreA = parseInt(n.scoreA) || 0;
        if (typeof n.scoreB !== 'number') n.scoreB = parseInt(n.scoreB) || 0;
      });

      StorageService.save();
    } catch (err) {
      console.error('[Storage] Gagal memuat:', err);
      APP_STATE.matchesData = {};
      APP_STATE.bracketData = [];
    }

    if (APP_STATE.isAdmin) document.body.classList.add('is-admin');
  },

  save() {
    const setItemSafe = (key, val) => {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (e) {
        console.warn('[Storage] Gagal simpan key', key, e);
      }
    };

    setItemSafe(CONFIG.STORAGE_KEYS.MATCHES, APP_STATE.matchesData || {});
    setItemSafe(CONFIG.STORAGE_KEYS.BRACKET, APP_STATE.bracketData || []);
    setItemSafe(CONFIG.STORAGE_KEYS.FAVORITES, APP_STATE.favorites || []);
    setItemSafe('unwahas_ui_state_v1', {
      page: APP_STATE.activePage || 'landing',
      category: APP_STATE.currentCategory || 'live',
      currentMatchId: APP_STATE.currentMatchId || null
    });

    try {
      const key = StorageService.getCustomTrophyKey();
      if (APP_STATE.customTrophy) {
        localStorage.setItem(key, APP_STATE.customTrophy);
      } else {
        localStorage.removeItem(key);
      }
    } catch (e) {
      console.warn('[Storage] Gagal simpan piala custom', e);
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
