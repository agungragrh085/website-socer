window.Bracket = {
  connectingFrom: null,

  getDefaultBracket() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);
    const d = `${dd}/${mm}/${yy}`;
    const L = CONFIG.DEFAULT_LOGO;

    return [
      { id: 'g1', round: 'Penyisihan Grup', date: d, teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, logoA: L, logoB: L, x: 30, y: 50, links: ['r16a'] },
      { id: 'g2', round: 'Penyisihan Grup', date: d, teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, logoA: L, logoB: L, x: 30, y: 230, links: ['r16b'] },
      { id: 'r16a', round: '16 Besar', date: d, teamA: 'Spanyol', scoreA: 3, teamB: 'Belanda', scoreB: 1, logoA: L, logoB: L, x: 330, y: 50, links: ['qf1'] },
      { id: 'r16b', round: '16 Besar', date: d, teamA: 'Argentina', scoreA: 2, teamB: 'Portugal', scoreB: 0, logoA: L, logoB: L, x: 330, y: 230, links: ['qf2'] },
      { id: 'qf1', round: '8 Besar', date: d, teamA: 'Spanyol', scoreA: 2, teamB: 'Jerman', scoreB: 1, logoA: L, logoB: L, x: 630, y: 50, links: ['sf1'] },
      { id: 'qf2', round: '8 Besar', date: d, teamA: 'Argentina', scoreA: 1, teamB: 'Brasil', scoreB: 0, logoA: L, logoB: L, x: 630, y: 230, links: ['sf2'] },
      { id: 'sf1', round: 'Semifinal', date: d, teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, logoA: L, logoB: L, x: 930, y: 50, links: ['f1'] },
      { id: 'sf2', round: 'Semifinal', date: d, teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, logoA: L, logoB: L, x: 930, y: 230, links: ['f1'] },
      { id: 'f1', round: 'Final', date: d, teamA: 'Spanyol', scoreA: 1, teamB: 'Argentina', scoreB: 0, logoA: L, logoB: L, x: 1230, y: 140, links: [] }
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
    if (hint) {
      hint.classList.toggle('hidden', !APP_STATE.isAdmin);
      if (APP_STATE.isAdmin) {
        hint.innerHTML = '<i class="fa-solid fa-info-circle text-amber-500"></i> Mode Admin: Tarik titik kuning kanan-tengah kartu ke kartu tujuan untuk menyambung. Klik 2x kepala panah untuk memutus sambungan.';
      }
    }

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

        <!-- TITIK PORT BAGIAN BAWAH TENGAH (GAYA MANYCHAT) -->
        <div class="bracket-port" data-from="${node.id}" title="Tarik ke kotak tujuan untuk menyambung"></div>
      `;

      const port = card.querySelector('.bracket-port');
      if (port) {
        port.addEventListener('pointerdown', (e) => Bracket.startDragConnect(e, node.id, port));
      }

      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.bracket-port, button, input, label')) return;
        Bracket.startDrag(e, card, node);
      });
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
      if (e.target.closest('input, button, select, textarea, label, .bracket-port')) return;
      if (!APP_STATE.isAdmin) Bracket.openDetail(node);
    });

    return card;
  },

  updateData(id, field, value) {
    const node = APP_STATE.bracketData.find(n => n.id === id);
    if (!node) return;
    node[field] = (field === 'scoreA' || field === 'scoreB') ? (parseInt(value) || 0) : value;
    StorageService.save();
    requestAnimationFrame(() => Bracket.drawLines());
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

  /* ============ DRAG DARI TITIK PORT KE KOTAK LAIN (MANYCHAT STYLE) ============ */
  startDragConnect(e, fromId, portEl) {
    if (!APP_STATE.isAdmin) return;
    e.preventDefault();
    e.stopPropagation();

    const canvas = document.getElementById('bracket-canvas');
    const svg = document.getElementById('bracket-svg');
    if (!canvas || !svg) return;

    const fromEl = canvas.querySelector(`.match-card[data-id="${fromId}"]`);
    if (!fromEl) return;

    const ns = 'http://www.w3.org/2000/svg';
    const tempPath = document.createElementNS(ns, 'path');
    tempPath.setAttribute('fill', 'none');
    tempPath.setAttribute('stroke', '#38bdf8');
    tempPath.setAttribute('stroke-width', '2.5');
    tempPath.setAttribute('stroke-dasharray', '6 5');
    svg.appendChild(tempPath);

    let hoveredCard = null;

    const startPt = {
      x: fromEl.offsetLeft + fromEl.offsetWidth / 2,
      y: fromEl.offsetTop + fromEl.offsetHeight
    };

    function getCanvasPoint(ev) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top
      };
    }

    function updateTemp(ev) {
      const pt = getCanvasPoint(ev);
      const dx = pt.x - startPt.x;
      const dy = pt.y - startPt.y;
      const c1x = startPt.x;
      const c1y = startPt.y + Math.max(40, Math.abs(dy) * 0.5);
      const c2x = pt.x;
      const c2y = pt.y - Math.max(30, Math.abs(dy) * 0.3);
      tempPath.setAttribute('d', `M ${startPt.x} ${startPt.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${pt.x} ${pt.y}`);

      const elUnder = document.elementFromPoint(ev.clientX, ev.clientY);
      const targetCard = elUnder ? elUnder.closest('.match-card') : null;

      if (hoveredCard && hoveredCard !== targetCard) {
        hoveredCard.classList.remove('connect-target-hover');
      }
      if (targetCard && targetCard.dataset.id !== fromId) {
        targetCard.classList.add('connect-target-hover');
        hoveredCard = targetCard;
      } else {
        hoveredCard = null;
      }
    }

    function onUp(ev) {
      document.removeEventListener('pointermove', updateTemp);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      tempPath.remove();

      if (hoveredCard) hoveredCard.classList.remove('connect-target-hover');

      const elUnder = document.elementFromPoint(ev.clientX, ev.clientY);
      const targetCard = elUnder ? elUnder.closest('.match-card') : null;

      if (targetCard && targetCard.dataset.id && targetCard.dataset.id !== fromId) {
        Bracket.addLink(fromId, targetCard.dataset.id);
      }
      Bracket.drawLines();
    }

    document.addEventListener('pointermove', updateTemp);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  },

  addLink(fromId, toId) {
    if (fromId === toId) return;
    const from = APP_STATE.bracketData.find(n => n.id === fromId);
    if (!from) return;
    if (!Array.isArray(from.links)) from.links = [];
    if (!from.links.includes(toId)) {
      from.links.push(toId);
    } else {
      // Jika sudah tersambung, tarik ulang ke kotak yang sama = lepas sambungan
      from.links = from.links.filter(t => t !== toId);
    }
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
      : (last ? last.x + 300 : 30);
    const y = sameRound.length > 0
      ? Math.max(...sameRound.map(n => n.y)) + 180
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

  /* ============ DRAG PINDAH KOTAK ============ */
  startDrag(e, card, node) {
    if (!APP_STATE.isAdmin) return;
    if (e.target.closest('input, button, select, textarea, label, .bracket-port')) return;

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
      const maxY = canvas.clientHeight - card.offsetHeight - 16;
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

    const finals = APP_STATE.bracketData.filter(n => {
      const r = (n.round || '').toLowerCase().trim();
      return r === 'final';
    });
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

  /* ============ GARIS MELENGKUNG + PANAH ============ */
  drawLines() {
    const canvas = document.getElementById('bracket-canvas');
    const svg = document.getElementById('bracket-svg');
    if (!canvas || !svg) return;

    svg.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('width', canvas.clientWidth);
    svg.setAttribute('height', canvas.clientHeight);

    // Marker panah
    const defs = document.createElementNS(ns, 'defs');
    const marker = document.createElementNS(ns, 'marker');
    marker.setAttribute('id', 'bracket-arrow');
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '8');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '6');
    marker.setAttribute('markerHeight', '6');
    marker.setAttribute('orient', 'auto-start-reverse');
    const arrowPath = document.createElementNS(ns, 'path');
    arrowPath.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z');
    arrowPath.setAttribute('fill', 'rgba(251, 191, 36, 0.85)');
    marker.appendChild(arrowPath);
    defs.appendChild(marker);
    svg.appendChild(defs);

    APP_STATE.bracketData.forEach(node => {
      const fromEl = canvas.querySelector(`.match-card[data-id="${node.id}"]`);
      if (!fromEl) return;
      const links = Array.isArray(node.links) ? node.links : [];
      links.forEach(toId => {
        const toEl = canvas.querySelector(`.match-card[data-id="${toId}"]`);
        if (!toEl) return;

        // Keluar dari titik bawah-tengah kotak A
        const x1 = fromEl.offsetLeft + fromEl.offsetWidth / 2;
        const y1 = fromEl.offsetTop + fromEl.offsetHeight;

        // Masuk ke sisi kiri-tengah atau atas-tengah kotak B
        const sameCol = Math.abs(toEl.offsetLeft - fromEl.offsetLeft) < 60;
        const x2 = sameCol ? toEl.offsetLeft + toEl.offsetWidth / 2 : toEl.offsetLeft;
        const y2 = sameCol ? toEl.offsetTop : toEl.offsetTop + toEl.offsetHeight / 2;

        const dy = Math.max(50, Math.abs(y2 - y1) * 0.5);
        const dx = Math.max(50, Math.abs(x2 - x1) * 0.45);

        let d;
        if (sameCol) {
          d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
        } else {
          const goRight = x2 >= x1;
          d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2 - (goRight ? dx : -dx)} ${y2}, ${x2} ${y2}`;
        }

        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'rgba(251, 191, 36, 0.75)');
        path.setAttribute('stroke-width', '2.2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('marker-end', 'url(#bracket-arrow)');
        svg.appendChild(path);
      });
    });

    // Garis ke piala
    const trophy = document.getElementById('bracket-trophy-box');
    if (trophy && trophy.dataset.fromId) {
      const fromEl = canvas.querySelector(`.match-card[data-id="${trophy.dataset.fromId}"]`);
      if (fromEl) {
        const x1 = fromEl.offsetLeft + fromEl.offsetWidth / 2;
        const y1 = fromEl.offsetTop + fromEl.offsetHeight;
        const x2 = parseFloat(trophy.style.left || 0) + 65;
        const y2 = parseFloat(trophy.style.top || 0);
        const d = `M ${x1} ${y1} C ${x1} ${y1 + 50}, ${x2} ${y2 - 50}, ${x2} ${y2}`;
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'rgba(251, 191, 36, 0.75)');
        path.setAttribute('stroke-width', '2.2');
        path.setAttribute('marker-end', 'url(#bracket-arrow)');
        svg.appendChild(path);
      }
    }
  },

  /* ============ TOMBOL < > PER BABAK ============ */
  scrollRound(dir) {
    const viewport = document.getElementById('bracket-wrapper');
    if (!viewport) return;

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

window.addEventListener('resize', () => {
  if (document.getElementById('bracket-canvas')) {
    setTimeout(() => {
      Bracket.updateTrophy();
      Bracket.drawLines();
    }, 120);
  }
});
