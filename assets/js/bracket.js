window.Bracket = {
  currentIndex: 0,

  getDefaultBracket() {
    return [
      // Penyisihan Grup
      { id: 'g1', round: 'Penyisihan Grup', teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      { id: 'g2', round: 'Penyisihan Grup', teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      { id: 'g3', round: 'Penyisihan Grup', teamA: 'Jerman', scoreA: 1, teamB: 'Brasil', scoreB: 1, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      { id: 'g4', round: 'Penyisihan Grup', teamA: 'Portugal', scoreA: 2, teamB: 'Belanda', scoreB: 0, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      // 16 Besar
      { id: 'r16a', round: '16 Besar', teamA: 'Spanyol', scoreA: 3, teamB: 'Belanda', scoreB: 1, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      { id: 'r16b', round: '16 Besar', teamA: 'Argentina', scoreA: 2, teamB: 'Portugal', scoreB: 0, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      // 8 Besar
      { id: 'qf1', round: '8 Besar', teamA: 'Spanyol', scoreA: 2, teamB: 'Jerman', scoreB: 1, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      { id: 'qf2', round: '8 Besar', teamA: 'Argentina', scoreA: 1, teamB: 'Brasil', scoreB: 0, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      // Semifinal
      { id: 'sf1', round: 'Semifinal', teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      { id: 'sf2', round: 'Semifinal', teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO },
      // Final
      { id: 'f1', round: 'Final', teamA: 'Spanyol', scoreA: 1, teamB: 'Argentina', scoreB: 0, logoA: CONFIG.DEFAULT_LOGO, logoB: CONFIG.DEFAULT_LOGO }
    ];
  },

  // Urutan babak otomatis
  ROUNDS: ['Penyisihan Grup', '16 Besar', '8 Besar', 'Semifinal', 'Final'],

  getNextRoundName() {
    const existing = Array.isArray(APP_STATE.bracketData) ? APP_STATE.bracketData : [];
    if (existing.length === 0) return 'Penyisihan Grup';
    const last = existing[existing.length - 1].round || 'Penyisihan Grup';
    const idx = Bracket.ROUNDS.indexOf(last);
    if (idx === -1 || idx === Bracket.ROUNDS.length - 1) return 'Final';
    return Bracket.ROUNDS[idx + 1];
  },

  groupByRound(data) {
    const groups = {};
    Bracket.ROUNDS.forEach(r => groups[r] = []);
    data.forEach(node => {
      const r = node.round && Bracket.ROUNDS.includes(node.round) ? node.round : 'Penyisihan Grup';
      if (!groups[r]) groups[r] = [];
      groups[r].push(node);
    });
    return groups;
  },

  render() {
    const track = document.getElementById('bracket-track');
    if (!track) return;

    if (!Array.isArray(APP_STATE.bracketData) || APP_STATE.bracketData.length === 0) {
      APP_STATE.bracketData = Bracket.getDefaultBracket();
      StorageService.save();
    }

    const btn = document.getElementById('btn-add-bracket');
    const hint = document.getElementById('bracket-hint');
    if (btn) {
      btn.classList.toggle('hidden', !APP_STATE.isAdmin);
      btn.classList.toggle('flex', APP_STATE.isAdmin);
    }
    if (hint) hint.classList.toggle('hidden', !APP_STATE.isAdmin);

    const groups = Bracket.groupByRound(APP_STATE.bracketData);
    track.innerHTML = '';

    // Render per babak
    Bracket.ROUNDS.forEach(round => {
      const list = groups[round];
      if (!list || list.length === 0) return;

      const col = document.createElement('div');
      col.className = 'bracket-column';

      const title = document.createElement('div');
      title.className = 'bracket-column-title';
      title.textContent = round;
      col.appendChild(title);

      list.forEach(node => {
        col.appendChild(Bracket.createMatchCard(node));
      });

      track.appendChild(col);
    });

    // Piala di ujung setelah Final
    const trophyBox = document.createElement('div');
    trophyBox.className = 'trophy-final-box';
    trophyBox.innerHTML = `
      <img src="${CONFIG.DEFAULT_TROPHY}" alt="Piala">
      <span>Juara</span>
    `;
    track.appendChild(trophyBox);

    // Garis penghubung SVG
    requestAnimationFrame(() => Bracket.drawConnectors());
  },

  createMatchCard(node) {
    const card = document.createElement('div');
    card.className = 'match-card';
    if (APP_STATE.isAdmin) card.classList.add('admin-mode');

    const logoA = node.logoA || CONFIG.DEFAULT_LOGO;
    const logoB = node.logoB || CONFIG.DEFAULT_LOGO;

    if (APP_STATE.isAdmin) {
      card.innerHTML = `
        <button onclick="Bracket.deleteNode('${node.id}', event)" class="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full text-[10px] flex items-center justify-center z-20"><i class="fa-solid fa-xmark"></i></button>
        <div class="match-card-round-tag">${node.round}</div>
        <div class="match-team-row">
          <div class="match-team-info">
            <img src="${logoA}" class="match-team-logo" alt="logo">
            <input type="text" value="${node.teamA}" onchange="Bracket.updateData('${node.id}','teamA',this.value)">
          </div>
          <div class="match-score-badge"><input type="number" value="${node.scoreA}" onchange="Bracket.updateData('${node.id}','scoreA',this.value)"></div>
        </div>
        <div class="match-team-row">
          <div class="match-team-info">
            <img src="${logoB}" class="match-team-logo" alt="logo">
            <input type="text" value="${node.teamB}" onchange="Bracket.updateData('${node.id}','teamB',this.value)">
          </div>
          <div class="match-score-badge"><input type="number" value="${node.scoreB}" onchange="Bracket.updateData('${node.id}','scoreB',this.value)"></div>
        </div>
      `;
    } else {
      card.innerHTML = `
        <div class="match-card-round-tag">${node.round}</div>
        <div class="match-team-row">
          <div class="match-team-info">
            <img src="${logoA}" class="match-team-logo" alt="logo">
            <span class="match-team-name">${node.teamA}</span>
          </div>
          <span class="match-score-badge">${node.scoreA}</span>
        </div>
        <div class="match-team-row">
          <div class="match-team-info">
            <img src="${logoB}" class="match-team-logo" alt="logo">
            <span class="match-team-name">${node.teamB}</span>
          </div>
          <span class="match-score-badge">${node.scoreB}</span>
        </div>
      `;
      card.addEventListener('click', () => Bracket.openDetail(node));
    }

    return card;
  },

  openDetail(node) {
    const content = document.getElementById('bracket-detail-content');
    if (!content) return;
    const logoA = node.logoA || CONFIG.DEFAULT_LOGO;
    const logoB = node.logoB || CONFIG.DEFAULT_LOGO;

    content.innerHTML = `
      <div class="text-center mb-4">
        <span class="text-[10px] font-bold tracking-widest uppercase text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">${node.round}</span>
      </div>
      <div class="flex items-center justify-between gap-4 mb-4">
        <div class="flex flex-col items-center w-1/3">
          <img src="${logoA}" class="w-14 h-14 object-contain rounded-full bg-gray-800 p-2 border border-gray-600 mb-2">
          <span class="text-sm font-bold text-center">${node.teamA}</span>
        </div>
        <div class="text-center w-1/3">
          <div class="text-3xl font-black text-amber-400">${node.scoreA} - ${node.scoreB}</div>
          <span class="text-[10px] text-gray-400 uppercase tracking-widest">Skor</span>
        </div>
        <div class="flex flex-col items-center w-1/3">
          <img src="${logoB}" class="w-14 h-14 object-contain rounded-full bg-gray-800 p-2 border border-gray-600 mb-2">
          <span class="text-sm font-bold text-center">${node.teamB}</span>
        </div>
      </div>
      <div class="text-center mt-4">
        <img src="${CONFIG.DEFAULT_TROPHY}" class="h-20 mx-auto object-contain opacity-80" alt="Piala">
        <p class="text-[10px] text-gray-400 mt-1">Pertandingan Babak ${node.round}</p>
      </div>
    `;
    UI.openModal('bracketDetailModal');
  },

  updateData(id, field, value) {
    const node = APP_STATE.bracketData.find(b => b.id === id);
    if (!node) return;
    node[field] = (field === 'scoreA' || field === 'scoreB') ? (parseInt(value) || 0) : value;
    StorageService.save();
  },

  addNode() {
    if (!APP_STATE.isAdmin) return;
    const nextRound = Bracket.getNextRoundName();
    APP_STATE.bracketData.push({
      id: 'b_' + Date.now(),
      round: nextRound,
      teamA: 'Tim A', scoreA: 0,
      teamB: 'Tim B', scoreB: 0,
      logoA: CONFIG.DEFAULT_LOGO,
      logoB: CONFIG.DEFAULT_LOGO
    });
    StorageService.save();
    Bracket.render();
  },

  deleteNode(id, event) {
    if (event) event.stopPropagation();
    if (!confirm('Hapus pertandingan di bagan ini?')) return;
    APP_STATE.bracketData = APP_STATE.bracketData.filter(b => b.id !== id);
    StorageService.save();
    Bracket.render();
  },

  /* ================= GESER KANAN/KIRI PER BABAK ================= */
  scroll(direction) {
    const track = document.getElementById('bracket-track');
    if (!track) return;

    const wrapper = track.parentElement;
    const maxScroll = track.scrollWidth - wrapper.clientWidth;
    if (maxScroll <= 0) return;

    const step = wrapper.clientWidth * 0.8 * direction;
    Bracket.currentIndex = Math.max(0, Math.min(maxScroll, (Bracket.currentIndex || 0) + step));

    track.style.transform = `translateX(-${Bracket.currentIndex}px)`;
  },

  /* ================= GARIS PENGHUBUNG SVG ================= */
  drawConnectors() {
    const wrapper = document.querySelector('.bracket-wrapper');
    const track = document.getElementById('bracket-track');
    if (!wrapper || !track) return;

    // Hapus SVG lama
    const oldSvg = wrapper.querySelector('.bracket-connectors-svg');
    if (oldSvg) oldSvg.remove();

    const columns = track.querySelectorAll('.bracket-column');
    if (columns.length < 2) return;

    const wrapperRect = wrapper.getBoundingClientRect();
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.classList.add('bracket-connectors-svg');
    svg.style.position = 'absolute';
    svg.style.inset = '0';
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.pointerEvents = 'none';
    svg.style.zIndex = '1';

    // Koordinat relatif terhadap track (yang di-translate)
    const trackRect = track.getBoundingClientRect();

    for (let i = 0; i < columns.length - 1; i++) {
      const colA = columns[i];
      const colB = columns[i + 1];
      const cardsA = colA.querySelectorAll('.match-card');
      const cardsB = colB.querySelectorAll('.match-card');

      if (cardsA.length === 0 || cardsB.length === 0) continue;

      cardsA.forEach((cardA, idxA) => {
        const rectA = cardA.getBoundingClientRect();
        const targetB = cardsB[Math.min(idxA, cardsB.length - 1)];
        if (!targetB) return;
        const rectB = targetB.getBoundingClientRect();

        // Titik keluar kanan kartu A
        const x1 = rectA.right - trackRect.left;
        const y1 = rectA.top + rectA.height / 2 - trackRect.top;
        // Titik masuk kiri kartu B
        const x2 = rectB.left - trackRect.left;
        const y2 = rectB.top + rectB.height / 2 - trackRect.top;

        const midX = (x1 + x2) / 2;

        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'rgba(251, 191, 36, 0.45)');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        svg.appendChild(path);
      });
    }

    wrapper.appendChild(svg);
  }
};

// Re-draw garis saat resize
window.addEventListener('resize', () => {
  if (document.getElementById('bracket-track')) {
    setTimeout(() => Bracket.drawConnectors(), 150);
  }
});
