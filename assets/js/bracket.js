window.Bracket = {
  connectingFrom: null,
  dragState: null,

  getDefaultBracket() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);
    const d = `${dd}/${mm}/${yy}`;
    const L = CONFIG.DEFAULT_LOGO;

    return [
      { id: 'g1', round: 'Penyisihan Grup', date: d, teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, logoA: L, logoB: L, x: 30, y: 50, links: ['r16a'] },
      { id: 'g2', round: 'Penyisihan Grup', date: d, teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, logoA: L, logoB: L, x: 30, y: 210, links: ['r16b'] },
      { id: 'r16a', round: '16 Besar', date: d, teamA: 'Spanyol', scoreA: 3, teamB: 'Belanda', scoreB: 1, logoA: L, logoB: L, x: 320, y: 50, links: ['qf1'] },
      { id: 'r16b', round: '16 Besar', date: d, teamA: 'Argentina', scoreA: 2, teamB: 'Portugal', scoreB: 0, logoA: L, logoB: L, x: 320, y: 210, links: ['qf2'] },
      { id: 'qf1', round: '8 Besar', date: d, teamA: 'Spanyol', scoreA: 2, teamB: 'Jerman', scoreB: 1, logoA: L, logoB: L, x: 610, y: 50, links: ['sf1'] },
      { id: 'qf2', round: '8 Besar', date: d, teamA: 'Argentina', scoreA: 1, teamB: 'Brasil', scoreB: 0, logoA: L, logoB: L, x: 610, y: 210, links: ['sf2'] },
      { id: 'sf1', round: 'Semifinal', date: d, teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, logoA: L, logoB: L, x: 900, y: 50, links: ['f1'] },
      { id: 'sf2', round: 'Semifinal', date: d, teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, logoA: L, logoB: L, x: 900, y: 210, links: ['f1'] },
      { id: 'f1', round: 'Final', date: d, teamA: 'Spanyol', scoreA: 1, teamB: 'Argentina', scoreB: 0, logoA: L, logoB: L, x: 1190, y: 130, links: [] }
    ];
  },

  ROUNDS: ['Penyisihan Grup', '16 Besar', '8 Besar', 'Semifinal', 'Final'],

  ensureData() {
    const data = APP_STATE.bracketData;
    if (!Array.isArray(data) || data.length === 0 || data.some(n => typeof n.x !== 'number' || !Array.isArray(n.links))) {
      APP_STATE.bracketData = Bracket.getDefaultBracket();
      StorageService.save();
    }
  },

  render() {
    const canvas = document.getElementById('bracket-canvas');
    if (!canvas) return;

    Bracket.ensureData();

    const btn = document.getElementById('btn-add-bracket');
    const hint = document.getElementById('bracket-hint');
    if (btn) {
      btn.classList.toggle('hidden', !APP_STATE.isAdmin);
      btn.classList.toggle('flex', APP_STATE.isAdmin);
    }
    if (hint) hint.classList.toggle('hidden', !APP_STATE.isAdmin);

    canvas.innerHTML = '';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'bracket-svg';
    svg.classList.add('bracket-connectors-svg');
    canvas.appendChild(svg);

    APP_STATE.bracketData.forEach(node => canvas.appendChild(Bracket.createCard(node)));

    const trophy = document.createElement('div');
    trophy.id = 'bracket-trophy-box';
    trophy.className = 'trophy-final-box';
    trophy.innerHTML = `<img src="${CONFIG.DEFAULT_TROPHY}" alt="Piala"><span>Juara</span>`;
    canvas.appendChild(trophy);

    requestAnimationFrame(() => {
      Bracket.updateTrophy();
      Bracket.drawLines();
    });
  },

  createCard(node) {
    const card = document.createElement('div');
    card.className = 'match-card' + (APP_STATE.isAdmin ? ' admin-mode' : '');
    card.dataset.id = node.id;
    card.style.left = node.x + 'px';
    card.style.top = node.y + 'px';

    const logoA = node.logoA || CONFIG.DEFAULT_LOGO;
    const logoB = node.logoB || CONFIG.DEFAULT_LOGO;

    if (APP_STATE.isAdmin) {
      card.innerHTML = `
        <button class="card-delete-btn" onclick="Bracket.deleteNode('${node.id}', event)" title="Hapus"><i class="fa-solid fa-xmark"></i></button>
        <button class="card-link-btn" onclick="Bracket.startConnect('${node.id}', event)" title="Hubungkan ke kartu lain"><i class="fa-solid fa-link"></i></button>

        <input class="round-input" value="${node.round}" placeholder="Nama Babak"
          onchange="Bracket.updateData('${node.id}','round',this.value)">
        <input class="date-input" value="${node.date || ''}" placeholder="dd/mm/yy"
          onchange="Bracket.updateData('${node.id}','date',this.value)">

        <div class="match-team-row">
          <div class="match-team-info">
            <label class="logo-edit-label" title="Ganti logo">
              <img src="${logoA}" class="match-team-logo" alt="logo">
              <input type="file" accept="image/*" onchange="Bracket.uploadLogo('${node.id}','A',this)">
            </label>
            <input type="text" value="${node.teamA}" onchange="Bracket.updateData('${node.id}','teamA',this.value)">
          </div>
          <div class="match-score-badge">
            <input type="number" value="${node.scoreA}" onchange="Bracket.updateData('${node.id}','scoreA',this.value)">
          </div>
        </div>

        <div class="match-team-row">
          <div class="match-team-info">
            <label class="logo-edit-label" title="Ganti logo">
              <img src="${logoB}" class="match-team-logo" alt="logo">
              <input type="file" accept="image/*" onchange="Bracket.uploadLogo('${node.id}','B',this)">
            </label>
            <input type="text" value="${node.teamB}" onchange="Bracket.updateData('${node.id}','teamB',this.value)">
          </div>
          <div class="match-score-badge">
            <input type="number" value="${node.scoreB}" onchange="Bracket.updateData('${node.id}','scoreB',this.value)">
          </div>
        </div>
      `;

      card.addEventListener('pointerdown', (e) => Bracket.startDrag(e, card, node));
    } else {
      card.innerHTML = `
        <div class="match-card-round-tag">${node.round}</div>
        <div class="match-date">${node.date || ''}</div>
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
    }

    card.addEventListener('click', (e) => {
      if (e.target.closest('input, button, select, textarea, label')) return;
      if (APP_STATE.isAdmin) {
        if (Bracket.connectingFrom) {
          if (Bracket.connectingFrom !== node.id) {
            Bracket.toggleLink(Bracket.connectingFrom, node.id);
          }
          Bracket.cancelConnect();
        }
      } else {
        Bracket.openDetail(node);
      }
    });

    if (Bracket.connectingFrom === node.id) card.classList.add('connecting-source');
    return card;
  },

  updateData(id, field, value) {
    const node = APP_STATE.bracketData.find(n => n.id === id);
    if (!node) return;
    node[field] = (field === 'scoreA' || field === 'scoreB') ? (parseInt(value) || 0) : value;
    StorageService.save();
  },

  async uploadLogo(id, side, input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const dataUrl = await Utils.readFileAsDataURL(file);
    const node = APP_STATE.bracketData.find(n => n.id === id);
    if (!node || !dataUrl) return;
    if (side === 'A') node.logoA = dataUrl;
    else node.logoB = dataUrl;
    StorageService.save();
    Bracket.render();
  },

  startConnect(id, event) {
    if (event) event.stopPropagation();
    if (!APP_STATE.isAdmin) return;
    Bracket.connectingFrom = id;
    const hint = document.getElementById('bracket-hint');
    if (hint) {
      hint.classList.remove('hidden');
      hint.innerHTML = '<i class="fa-solid fa-link text-amber-400"></i> Pilih kartu tujuan untuk menyambung / melepas garis. Tekan Esc untuk batal.';
    }
    Bracket.render();
  },

  cancelConnect() {
    Bracket.connectingFrom = null;
    const hint = document.getElementById('bracket-hint');
    if (hint && APP_STATE.isAdmin) {
      hint.innerHTML = '<i class="fa-solid fa-info-circle text-amber-500"></i> Mode Admin: Geser kartu bebas, edit teks/skor/tanggal, klik ikon rantai untuk menghubungkan kartu.';
    }
    Bracket.render();
  },

  toggleLink(fromId, toId) {
    if (fromId === toId) return;
    const from = APP_STATE.bracketData.find(n => n.id === fromId);
    if (!from) return;
    if (!Array.isArray(from.links)) from.links = [];
    const idx = from.links.indexOf(toId);
    if (idx >= 0) from.links.splice(idx, 1);
    else from.links.push(toId);
    StorageService.save();
  },

  deleteNode(id, event) {
    if (event) event.stopPropagation();
    if (!confirm('Hapus kartu pertandingan ini?')) return;
    APP_STATE.bracketData = APP_STATE.bracketData.filter(n => n.id !== id);
    APP_STATE.bracketData.forEach(n => {
      if (Array.isArray(n.links)) n.links = n.links.filter(t => t !== id);
    });
    StorageService.save();
    Bracket.render();
  },

  addNode() {
    if (!APP_STATE.isAdmin) return;

    let maxIdx = -1;
    APP_STATE.bracketData.forEach(n => {
      const i = Bracket.ROUNDS.indexOf(n.round);
      if (i > maxIdx) maxIdx = i;
    });
    const nextRound = maxIdx >= 0 && maxIdx < Bracket.ROUNDS.length - 1
      ? Bracket.ROUNDS[maxIdx + 1]
      : (maxIdx === -1 ? 'Penyisihan Grup' : 'Final');

    const now = new Date();
    const d = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getFullYear()).slice(-2)}`;

    const sameRound = APP_STATE.bracketData.filter(n => n.round === nextRound);
    const last = APP_STATE.bracketData[APP_STATE.bracketData.length - 1];
    const x = sameRound.length > 0
      ? Math.max(...sameRound.map(n => n.x))
      : (last ? last.x + 290 : 30);
    const y = sameRound.length > 0
      ? Math.max(...sameRound.map(n => n.y)) + 160
      : 50;

    APP_STATE.bracketData.push({
      id: 'b_' + Date.now(),
      round: nextRound,
      date: d,
      teamA: 'Tim A', scoreA: 0,
      teamB: 'Tim B', scoreB: 0,
      logoA: CONFIG.DEFAULT_LOGO,
      logoB: CONFIG.DEFAULT_LOGO,
      x, y,
      links: []
    });
    StorageService.save();
    Bracket.render();
  },

  /* ============ DRAG BEBAS ============ */
  startDrag(e, card, node) {
    if (!APP_STATE.isAdmin) return;
    if (e.target.closest('input, button, select, textarea, label')) return;

    e.preventDefault();
    const canvas = document.getElementById('bracket-canvas');
    if (!canvas) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = node.x;
    const origY = node.y;
    let moved = false;

    function onMove(ev) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      moved = true;

      const maxX = canvas.clientWidth - card.offsetWidth - 8;
      const maxY = canvas.clientHeight - card.offsetHeight - 8;
      node.x = Math.max(8, Math.min(maxX, origX + dx));
      node.y = Math.max(8, Math.min(maxY, origY + dy));
      card.style.left = node.x + 'px';
      card.style.top = node.y + 'px';
      Bracket.updateTrophy();
      Bracket.drawLines();
    }

    function onUp() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      if (moved) {
        StorageService.save();
        Bracket.updateTrophy();
        Bracket.drawLines();
      }
    }

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  },

  /* ============ PIALA ============ */
  updateTrophy() {
    const canvas = document.getElementById('bracket-canvas');
    const trophy = document.getElementById('bracket-trophy-box');
    if (!canvas || !trophy) return;

    const finals = APP_STATE.bracketData.filter(n => (n.round || '').toLowerCase().includes('final'));
    let target = null;
    if (finals.length) target = finals.reduce((a, b) => (b.x > a.x ? b : a));
    else if (APP_STATE.bracketData.length) {
      target = APP_STATE.bracketData.reduce((a, b) => (b.x > a.x ? b : a));
    }
    if (!target) return;

    const cardEl = canvas.querySelector(`.match-card[data-id="${target.id}"]`);
    const w = cardEl ? cardEl.offsetWidth : 210;
    const h = cardEl ? cardEl.offsetHeight : 100;
    const trophyW = 130;
    const trophyH = 110;

    let tx = target.x + w + 90;
    let ty = target.y + (h - trophyH) / 2;
    const maxX = canvas.clientWidth - trophyW - 8;
    const maxY = canvas.clientHeight - trophyH - 8;
    tx = Math.max(8, Math.min(maxX, tx));
    ty = Math.max(8, Math.min(maxY, ty));

    trophy.style.left = tx + 'px';
    trophy.style.top = ty + 'px';
    trophy.dataset.fromId = target.id;
  },

  /* ============ GARIS PENGHUBUNG ============ */
  drawLines() {
    const canvas = document.getElementById('bracket-canvas');
    const svg = document.getElementById('bracket-svg');
    if (!canvas || !svg) return;

    svg.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('width', canvas.clientWidth);
    svg.setAttribute('height', canvas.clientHeight);

    APP_STATE.bracketData.forEach(node => {
      const fromEl = canvas.querySelector(`.match-card[data-id="${node.id}"]`);
      if (!fromEl) return;
      const links = Array.isArray(node.links) ? node.links : [];
      links.forEach(toId => {
        const target = APP_STATE.bracketData.find(n => n.id === toId);
        const toEl = canvas.querySelector(`.match-card[data-id="${toId}"]`);
        if (!target || !toEl) return;
        Bracket.svgCurve(svg, ns,
          fromEl.offsetLeft + fromEl.offsetWidth,
          fromEl.offsetTop + fromEl.offsetHeight / 2,
          toEl.offsetLeft,
          toEl.offsetTop + toEl.offsetHeight / 2
        );
      });
    });

    const trophy = document.getElementById('bracket-trophy-box');
    if (trophy && trophy.dataset.fromId) {
      const fromEl = canvas.querySelector(`.match-card[data-id="${trophy.dataset.fromId}"]`);
      if (fromEl) {
        Bracket.svgCurve(svg, ns,
          fromEl.offsetLeft + fromEl.offsetWidth,
          fromEl.offsetTop + fromEl.offsetHeight / 2,
          parseFloat(trophy.style.left || 0),
          parseFloat(trophy.style.top || 0) + 55
        );
      }
    }
  },

  svgCurve(svg, ns, x1, y1, x2, y2) {
    const midX = (x1 + x2) / 2;
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'rgba(251, 191, 36, 0.6)');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    svg.appendChild(path);
  },

  /* ============ TOMBOL < > PER BABAK ============ */
  scrollRound(dir) {
    const viewport = document.getElementById('bracket-wrapper');
    const canvas = document.getElementById('bracket-canvas');
    if (!viewport || !canvas) return;

    const rounds = {};
    APP_STATE.bracketData.forEach(n => {
      const r = n.round || 'Babak';
      if (!rounds[r]) rounds[r] = [];
      rounds[r].push(n.x + 105);
    });
    const centers = Object.keys(rounds).map(r => ({
      r,
      center: rounds[r].reduce((a, b) => a + b, 0) / rounds[r].length
    })).sort((a, b) => a.center - b.center);

    if (centers.length === 0) {
      viewport.scrollBy({ left: dir * viewport.clientWidth * 0.8, behavior: 'smooth' });
      return;
    }

    const viewCenter = viewport.scrollLeft + viewport.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    centers.forEach((c, i) => {
      const dist = Math.abs(c.center - viewCenter);
      if (dist < best) { best = dist; nearest = i; }
    });

    let targetIdx = nearest + dir;
    if (targetIdx < 0) targetIdx = 0;
    if (targetIdx > centers.length - 1) targetIdx = centers.length - 1;

    const targetLeft = centers[targetIdx].center - viewport.clientWidth / 2;
    viewport.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  },

  /* ============ DETAIL MODAL (MODE USER) ============ */
  openDetail(node) {
    const content = document.getElementById('bracket-detail-content');
    if (!content) return;
    const logoA = node.logoA || CONFIG.DEFAULT_LOGO;
    const logoB = node.logoB || CONFIG.DEFAULT_LOGO;

    content.innerHTML = `
      <div class="text-center mb-3">
        <span class="detail-round-badge">${node.round}</span>
        <div class="match-date mt-1">${node.date || ''}</div>
      </div>

      <div class="flex items-center justify-between gap-3 mb-3">
        <div class="flex flex-col items-center w-1/3">
          <img src="${logoA}" class="detail-logo" alt="logo">
          <span class="text-sm font-bold text-center mt-1">${node.teamA}</span>
        </div>
        <div class="text-center w-1/3">
          <div class="text-3xl font-black text-amber-400">${node.scoreA} - ${node.scoreB}</div>
          <span class="text-[10px] text-gray-400 uppercase tracking-widest">Skor</span>
        </div>
        <div class="flex flex-col items-center w-1/3">
          <img src="${logoB}" class="detail-logo" alt="logo">
          <span class="text-sm font-bold text-center mt-1">${node.teamB}</span>
        </div>
      </div>

      <div class="flex justify-center mb-2">
        <img src="${CONFIG.DEFAULT_TROPHY}" class="h-16 object-contain opacity-85" alt="Piala">
      </div>

      <div class="detail-pitch-wrap">
        <div class="pitch-container bracket-detail-pitch" id="bracket-detail-pitch"></div>
      </div>
    `;

    const pitchEl = document.getElementById('bracket-detail-pitch');
    if (pitchEl && window.Pitch) {
      pitchEl.innerHTML = '';
      const form = Pitch.getDefaultFormation('sepakbola');
      (form.A || []).forEach(p => pitchEl.appendChild(Pitch.createElement(p, 'A', false)));
      (form.B || []).forEach(p => pitchEl.appendChild(Pitch.createElement(p, 'B', false)));
    }

    UI.openModal('bracketDetailModal');
  }
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && Bracket.connectingFrom) Bracket.cancelConnect();
});

window.addEventListener('resize', () => {
  if (document.getElementById('bracket-canvas')) {
    setTimeout(() => {
      Bracket.updateTrophy();
      Bracket.drawLines();
    }, 120);
  }
});
