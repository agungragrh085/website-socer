window.Matches = {
  getDefaultMatches() {
    const futsalForm = Pitch.getDefaultFormation('futsal');
    const sepakForm = Pitch.getDefaultFormation('sepakbola');
    return {
      'm_default': {
        competition: 'Final Piala Dunia',
        scheduleStart: '2024-11-20T20:00',
        scheduleEnd: '2024-11-20T22:00',
        teamA: 'Spanyol', logoA: CONFIG.DEFAULT_LOGO, scoreA: 0,
        teamB: 'Argentina', logoB: CONFIG.DEFAULT_LOGO, scoreB: 0,
        compLogo: CONFIG.DEFAULT_TROPHY,
        trophyImg: CONFIG.DEFAULT_TROPHY,
        category: 'sepakbola',
        formation: sepakForm
      },
      'm_futsal_default': {
        competition: 'Liga Futsal UNWAHAS',
        scheduleStart: '2024-11-21T19:00',
        scheduleEnd: '2024-11-21T21:00',
        teamA: 'Futsal A', logoA: CONFIG.DEFAULT_LOGO, scoreA: 0,
        teamB: 'Futsal B', logoB: CONFIG.DEFAULT_LOGO, scoreB: 0,
        compLogo: CONFIG.DEFAULT_TROPHY,
        trophyImg: CONFIG.DEFAULT_TROPHY,
        category: 'futsal',
        formation: futsalForm
      }
    };
  },

  isFavorite(id) {
    return Array.isArray(APP_STATE.favorites) && APP_STATE.favorites.includes(id);
  },

  toggleFavorite(id, event) {
    if (event) event.stopPropagation();
    if (!Array.isArray(APP_STATE.favorites)) APP_STATE.favorites = [];
    const idx = APP_STATE.favorites.indexOf(id);
    if (idx >= 0) APP_STATE.favorites.splice(idx, 1);
    else APP_STATE.favorites.push(id);
    StorageService.save();
    Matches.renderLanding();
  },

  renderLanding() {
    const container = document.getElementById('match-list-container');
    if (!container) return;
    container.innerHTML = '';

    const addContainer = document.getElementById('add-match-container');
    if (addContainer) addContainer.classList.toggle('hidden', !APP_STATE.isAdmin);

    const matches = APP_STATE.matchesData || {};
    const filtered = Object.keys(matches).filter(key => {
      const m = matches[key];
      const status = Utils.getAutoStatus(m);
      if (status === 'finished') return false;
      const cat = m.category || 'sepakbola';
      if (APP_STATE.currentCategory === 'live') return true;
      return cat === APP_STATE.currentCategory;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="p-8 text-center text-gray-500 italic">Tidak ada pertandingan aktif.</div>`;
      return;
    }

    const grouped = {};
    filtered.forEach(key => {
      const m = matches[key];
      if (!grouped[m.competition]) grouped[m.competition] = { logo: m.compLogo, matches: [] };
      grouped[m.competition].matches.push({ id: key, ...m });
    });

    for (const compName in grouped) {
      const group = grouped[compName];
      let html = `<div class="bg-[#0f172a] px-4 py-2 flex justify-between items-center border-b border-gray-700 border-t mt-1">
        <div class="flex items-center gap-3 text-sm font-bold text-gray-300">
          ${group.logo ? `<img src="${group.logo}" class="competition-logo">` : '<i class="fa-solid fa-trophy text-amber-500"></i>'}
          <span>${compName}</span>
        </div>
        <div class="text-xs text-gray-400">1 X 2</div>
      </div>`;

      group.matches.forEach(m => {
        const status = Utils.getAutoStatus(m);
        const isLive = status === 'live';
        const timeStart = Utils.formatTime(m.scheduleStart);
        const timeEnd = Utils.formatTime(m.scheduleEnd);
        const logoA = m.logoA || CONFIG.DEFAULT_LOGO;
        const logoB = m.logoB || CONFIG.DEFAULT_LOGO;
        const fav = Matches.isFavorite(m.id);

        html += `<div onclick="App.openMatch('${m.id}')" class="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-gray-700/50 hover:bg-gray-800/50 cursor-pointer transition group">
          <div class="w-20 sm:w-24 flex items-center gap-2">
            ${isLive
              ? `<span class="live-dot w-2 h-2 bg-red-500 rounded-full"></span><span class="text-xs text-red-400 font-bold">LIVE</span>`
              : `<span class="text-xs sm:text-sm text-gray-400 font-medium">${timeStart} - ${timeEnd}</span>`}
          </div>
          <div class="flex-grow flex items-center justify-end gap-2 sm:gap-3 text-xs sm:text-sm font-semibold">
            <span class="truncate max-w-[80px] sm:max-w-none">${m.teamA}</span>
            <img src="${logoA}" class="w-5 h-5 sm:w-6 sm:h-6 object-contain">
            <span class="text-amber-500 font-bold text-sm sm:text-base mx-1 sm:mx-2">${m.scoreA} - ${m.scoreB}</span>
            <img src="${logoB}" class="w-5 h-5 sm:w-6 sm:h-6 object-contain">
            <span class="truncate max-w-[80px] sm:max-w-none">${m.teamB}</span>
          </div>
          <div class="flex items-center gap-2 sm:gap-3 w-12 sm:w-16 justify-end">
            <button onclick="Matches.toggleFavorite('${m.id}', event)" title="Favorit" class="hover:scale-125 transition">
              <i class="${fav ? 'fa-solid text-amber-400' : 'fa-regular text-gray-500'} fa-star"></i>
            </button>
          </div>
        </div>`;
      });

      container.innerHTML += html;
    }
  },

  renderHistory() {
    const container = document.getElementById('history-list-container');
    if (!container) return;
    container.innerHTML = '';

    const matches = APP_STATE.matchesData || {};
    const finished = Object.keys(matches).filter(key => {
      const m = matches[key];
      if (Utils.getAutoStatus(m) !== 'finished') return false;
      const cat = m.category || 'sepakbola';
      if (APP_STATE.currentCategory === 'live') return true;
      return cat === APP_STATE.currentCategory;
    });

    if (finished.length === 0) {
      container.innerHTML = `<div class="p-8 text-center text-gray-500 italic">Belum ada pertandingan yang selesai.</div>`;
      return;
    }

    finished.sort((a, b) => new Date(matches[b].scheduleEnd) - new Date(matches[a].scheduleEnd));

    let table = `<table class="w-full text-left border-collapse">
      <thead class="bg-[#0f172a] text-amber-500 text-xs uppercase tracking-wider">
        <tr>
          <th class="p-4 border-b border-gray-700">Tanggal</th>
          <th class="p-4 border-b border-gray-700">Kompetisi</th>
          <th class="p-4 border-b border-gray-700 text-center">Skor</th>
          <th class="p-4 border-b border-gray-700">Aksi</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-800">`;

    finished.forEach(id => {
      const m = matches[id];
      table += `<tr class="hover:bg-gray-800/30 transition">
        <td class="p-4 text-xs text-gray-400">${Utils.formatDate(m.scheduleEnd)}</td>
        <td class="p-4 text-sm font-semibold text-gray-200">${m.competition}</td>
        <td class="p-4 text-center">
          <div class="flex items-center justify-center gap-2 text-sm font-bold">
            <span>${m.teamA}</span>
            <img src="${m.logoA || CONFIG.DEFAULT_LOGO}" class="w-4 h-4 object-contain">
            <span class="bg-black border border-gray-600 px-2 py-0.5 rounded text-amber-500">${m.scoreA} - ${m.scoreB}</span>
            <img src="${m.logoB || CONFIG.DEFAULT_LOGO}" class="w-4 h-4 object-contain">
            <span>${m.teamB}</span>
          </div>
        </td>
        <td class="p-4">
          <button onclick="App.openMatch('${id}')" class="text-xs text-amber-500 hover:text-white border border-amber-500/50 px-2 py-1 rounded transition">Lihat Detail</button>
        </td>
      </tr>`;
    });

    table += `</tbody></table>`;
    container.innerHTML = table;
  },

  addNew() {
    const newId = 'm_' + Date.now();
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const category = APP_STATE.currentCategory === 'futsal' ? 'futsal' : 'sepakbola';

    APP_STATE.matchesData[newId] = {
      competition: category === 'futsal' ? 'Kompetisi Futsal Baru' : 'Kompetisi Sepakbola Baru',
      scheduleStart: Utils.formatISO(now),
      scheduleEnd: Utils.formatISO(tomorrow),
      teamA: category === 'futsal' ? 'Tim Futsal A' : 'Tim A',
      logoA: '', scoreA: 0,
      teamB: category === 'futsal' ? 'Tim Futsal B' : 'Tim B',
      logoB: '', scoreB: 0,
      compLogo: '', trophyImg: CONFIG.DEFAULT_TROPHY,
      category,
      formation: Pitch.getDefaultFormation(category)
    };
    StorageService.save();
    if (window.Bracket) Bracket.syncFromMatches();
    App.openMatch(newId);
  },

  deleteCurrent() {
    if (!APP_STATE.currentMatchId) return alert('Tidak ada pertandingan yang dipilih.');
    if (!confirm('Apakah Anda yakin ingin menghapus pertandingan ini secara permanen?')) return;
    const delId = APP_STATE.currentMatchId;
    delete APP_STATE.matchesData[delId];
    if (Array.isArray(APP_STATE.bracketData)) {
      APP_STATE.bracketData = APP_STATE.bracketData.filter(n => n.matchId !== delId);
    }
    StorageService.save();
    alert('Pertandingan berhasil dihapus!');
    App.switchPage('landing');
  }
};
