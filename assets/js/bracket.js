window.Bracket = {
  connectingFrom: null,

  // Piala default umum (SVG emas transparan, bukan Piala Dunia)
  DEFAULT_TROPHY_SVG: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="35%" stop-color="#fbbf24"/>
          <stop offset="70%" stop-color="#d97706"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <linearGradient id="goldDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
      </defs>
      <path d="M32 24 C10 24, 8 52, 34 56" fill="none" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>
      <path d="M88 24 C110 24, 112 52, 86 56" fill="none" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>
      <path d="M30 14 H90 V40 C90 62, 72 74, 60 76 C48 74, 30 62, 30 40 Z" fill="url(#gold)" stroke="#92400e" stroke-width="2"/>
      <path d="M53 75 H67 L65 96 H55 Z" fill="url(#goldDark)"/>
      <rect x="44" y="96" width="32" height="7" rx="3" fill="url(#gold)" stroke="#92400e" stroke-width="1.5"/>
      <rect x="49" y="103" width="22" height="12" fill="url(#goldDark)"/>
      <rect x="34" y="115" width="52" height="10" rx="3" fill="url(#gold)" stroke="#92400e" stroke-width="2"/>
      <rect x="28" y="125" width="64" height="9" rx="4" fill="url(#goldDark)" stroke="#78350f" stroke-width="2"/>
      <path d="M40 24 C40 42, 46 54, 54 62" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-linecap="round"/>
    </svg>
  `),

  getDefaultBracket() {
    return [];
  },

  ROUNDS: ['Penyisihan Grup', '16 Besar', '8 Besar', 'Semifinal', 'Final'],

  ensureData() {
    if (!Array.isArray(APP_STATE.bracketData)) {
      APP_STATE.bracketData = [];
      StorageService.save();
    }
  },

  getTrophySrc() {
    if (APP_STATE.customTrophy) return APP_STATE.customTrophy;
    return Bracket.DEFAULT_TROPHY_SVG;
  },

  // Hapus background gambar piala otomatis (flood-fill pinggir + crop transparan)
  processTrophyFile(file, maxSize = 220) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            const scale = Math.min(1, 420 / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));

            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);

            const imgData = ctx.getImageData(0, 0, w, h);
            const data = imgData.data;

            const sampleIdx = [
              0,
              (w - 1) * 4,
              ((h - 1) * w) * 4,
              ((h - 1) * w + (w - 1)) * 4,
              Math.floor(w / 2) * 4,
              ((h - 1) * w + Math.floor(w / 2)) * 4
            ];
            let sr = 0, sg = 0, sb = 0, sa = 0;
            sampleIdx.forEach(i => {
              sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; sa += data[i + 3];
            });
            const n = sampleIdx.length;
            const bgR = sr / n, bgG = sg / n, bgB = sb / n;

            const colorDist = (i, r, g, b) => {
              const dr = data[i] - r;
              const dg = data[i + 1] - g;
              const db = data[i + 2] - b;
              return Math.sqrt(dr * dr + dg * dg + db * db);
            };

            let maxCornerDiff = 0;
            sampleIdx.forEach(i => {
              const d = colorDist(i, bgR, bgG, bgB);
              if (d > maxCornerDiff) maxCornerDiff = d;
            });

            const tol = 54;
            if (sa / n > 10 && maxCornerDiff < 70) {
              const visited = new Uint8Array(w * h);
              const queue = [];
              const pushPixel = (x, y) => {
                if (x < 0 || y < 0 || x >= w || y >= h) return;
                const p = y * w + x;
                if (visited[p]) return;
                const i = p * 4;
                if (data[i + 3] < 20 || colorDist(i, bgR, bgG, bgB) <= tol) {
                  visited[p] = 1;
                  queue.push(p);
                }
              };

              for (let x = 0; x < w; x++) { pushPixel(x, 0); pushPixel(x, h - 1); }
              for (let y = 0; y < h; y++) { pushPixel(0, y); pushPixel(w - 1, y); }

              let head = 0;
              while (head < queue.length) {
                const p = queue[head++];
                const x = p % w;
                const y = Math.floor(p / w);
                const i = p * 4;
                data[i + 3] = 0;
                pushPixel(x + 1, y);
                pushPixel(x - 1, y);
                pushPixel(x, y + 1);
                pushPixel(x, y - 1);
              }

              // Haluskan tepi sisa background
              for (let p = 0; p < w * h; p++) {
                const i = p * 4;
                if (data[i + 3] > 0 && colorDist(i, bgR, bgG, bgB) < tol * 1.15) {
                  const x = p % w;
                  const y = Math.floor(p / w);
                  let nearTransparent = false;
                  if (x > 0 && data[(p - 1) * 4 + 3] === 0) nearTransparent = true;
                  if (x < w - 1 && data[(p + 1) * 4 + 3] === 0) nearTransparent = true;
                  if (y > 0 && data[(p - w) * 4 + 3] === 0) nearTransparent = true;
                  if (y < h - 1 && data[(p + w) * 4 + 3] === 0) nearTransparent = true;
                  if (nearTransparent) data[i + 3] = 0;
                }
              }
            }

            ctx.putImageData(imgData, 0, 0);

            // Crop mengikuti objek piala yang tersisa
            let minX = w, minY = h, maxX = 0, maxY = 0;
            let found = false;
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 25) {
                  if (x < minX) minX = x;
                  if (y < minY) minY = y;
                  if (x > maxX) maxX = x;
                  if (y > maxY) maxY = y;
                  found = true;
                }
              }
            }

            if (!found) return resolve(canvas.toDataURL('image/png'));

            const pad = 4;
            const cropX = Math.max(0, minX - pad);
            const cropY = Math.max(0, minY - pad);
            const cropW = Math.min(w - cropX, (maxX - minX + 1) + pad * 2);
            const cropH = Math.min(h - cropY, (maxY - minY + 1) + pad * 2);

            const outScale = Math.min(1, maxSize / Math.max(cropW, cropH));
            const outW = Math.max(1, Math.round(cropW * outScale));
            const outH = Math.max(1, Math.round(cropH * outScale));

            const outCanvas = document.createElement('canvas');
            outCanvas.width = outW;
            outCanvas.height = outH;
            const outCtx = outCanvas.getContext('2d');
            outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

            resolve(outCanvas.toDataURL('image/png'));
          } catch (err) {
            console.warn('[processTrophyFile] fallback', err);
            resolve(e.target.result);
          }
        };
        img.onerror = () => resolve(e.target.result);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  },

  async handleTrophyUpload(file) {
    if (!file) return;
    const processed = await Bracket.processTrophyFile(file);
    if (!processed) return alert('Gagal memproses gambar piala.');
    APP_STATE.customTrophy = processed;
    StorageService.save();
    Bracket.render();
  },

  syncFromMatches() {
    if (!APP_STATE.matchesData) return false;
    const matches = APP_STATE.matchesData;
    let changed = false;
    Bracket.ensureData();

    Object.keys(matches).forEach(matchId => {
      const m = matches[matchId];
      if (!m) return;
      const dateStr = Utils.formatShortDate(m.scheduleStart);
      let node = APP_STATE.bracketData.find(n => n.matchId === matchId);

      if (!node) {
        const syncedNodes = APP_STATE.bracketData.filter(n => n.matchId);
        const x = 30;
        const y = 50 + syncedNodes.length * 175;
        node = {
          id: 'mnode_' + matchId,
          matchId: matchId,
          round: m.competition || 'Pertandingan',
          date: dateStr,
          teamA: m.teamA || 'Tim A',
          scoreA: parseInt(m.scoreA) || 0,
          teamB: m.teamB || 'Tim B',
          scoreB: parseInt(m.scoreB) || 0,
          logoA: m.logoA || CONFIG.DEFAULT_LOGO,
          logoB: m.logoB || CONFIG.DEFAULT_LOGO,
          x, y,
          links: []
        };
        APP_STATE.bracketData.push(node);
        changed = true;
      } else {
        const updates = {
          round: m.competition || node.round,
          date: dateStr || node.date,
          teamA: m.teamA || node.teamA,
          teamB: m.teamB || node.teamB,
          scoreA: typeof m.scoreA !== 'undefined' ? (parseInt(m.scoreA) || 0) : node.scoreA,
          scoreB: typeof m.scoreB !== 'undefined' ? (parseInt(m.scoreB) || 0) : node.scoreB,
          logoA: m.logoA || node.logoA,
          logoB: m.logoB || node.logoB
        };
        Object.keys(updates).forEach(k => {
          if (node[k] !== updates[k]) {
            node[k] = updates[k];
            changed = true;
          }
        });
      }
    });

    const before = APP_STATE.bracketData.length;
    APP_STATE.bracketData = APP_STATE.bracketData.filter(n => !n.matchId || matches[n.matchId]);
    if (APP_STATE.bracketData.length !== before) changed = true;

    if (changed) StorageService.save();
    return changed;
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
        hint.innerHTML = '<i class="fa-solid fa-info-circle text-amber-500"></i> Mode Admin: Tarik titik kuning di kanan-tengah kartu ke kartu tujuan untuk menyambung. Klik/tap 2x kepala panah untuk memutus sambungan. Klik gambar piala untuk mengganti piala custom.';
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
    trophy.className = 'trophy-final-box' + (APP_STATE.isAdmin ? ' admin-trophy' : '');
    trophy.innerHTML = `
      <img src="${Bracket.getTrophySrc()}" alt="Piala">
      <span>Juara</span>
      ${APP_STATE.isAdmin ? '<div class="trophy-edit-badge"><i class="fa-solid fa-camera"></i> Ganti Piala</div>' : ''}
      ${APP_STATE.isAdmin && APP_STATE.customTrophy ? '<button type="button" class="trophy-reset-btn" title="Kembalikan piala default">Reset</button>' : ''}
      <input type="file" id="bracket-trophy-input" accept="image/*" style="display:none">
    `;

    if (APP_STATE.isAdmin) {
      const input = trophy.querySelector('#bracket-trophy-input');
      trophy.addEventListener('click', (e) => {
        if (e.target.closest('.trophy-reset-btn')) return;
        if (input) input.click();
      });
      if (input) {
        input.addEventListener('change', () => {
          const f = input.files && input.files[0];
          if (f) Bracket.handleTrophyUpload(f);
        });
      }
      const resetBtn = trophy.querySelector('.trophy-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          APP_STATE.customTrophy = null;
          StorageService.save();
          Bracket.render();
        });
      }
    }

    canvas.appendChild(trophy);

    let maxY = 0;
    APP_STATE.bracketData.forEach(n => {
      const cardEl = canvas.querySelector(`.match-card[data-id="${n.id}"]`);
      const h = cardEl ? cardEl.offsetHeight : 110;
      if (n.y + h > maxY) maxY = n.y + h;
    });
    canvas.style.height = Math.max(900, maxY + 260) + 'px';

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

        <div class="bracket-port" data-from="${node.id}" title="Tarik ke kotak tujuan"></div>
      `;

      const port = card.querySelector('.bracket-port');
      if (port) {
        port.addEventListener('pointerdown', (e) => Bracket.startDragConnect(e, node.id));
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

    if (node.matchId && APP_STATE.matchesData[node.matchId]) {
      const m = APP_STATE.matchesData[node.matchId];
      if (field === 'round') m.competition = value;
      if (field === 'teamA') m.teamA = value;
      if (field === 'teamB') m.teamB = value;
      if (field === 'scoreA') m.scoreA = parseInt(value) || 0;
      if (field === 'scoreB') m.scoreB = parseInt(value) || 0;
    }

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

    if (node.matchId && APP_STATE.matchesData[node.matchId]) {
      const m = APP_STATE.matchesData[node.matchId];
      if (side === 'A') m.logoA = dataUrl;
      else m.logoB = dataUrl;
    }

    StorageService.save();
    Bracket.render();
  },

  startDragConnect(e, fromId) {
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
      x: fromEl.offsetLeft + fromEl.offsetWidth,
      y: fromEl.offsetTop + fromEl.offsetHeight / 2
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
      const c1x = startPt.x + Math.max(50, Math.abs(dx) * 0.5);
      const c1y = startPt.y;
      const c2x = pt.x - Math.max(50, Math.abs(dx) * 0.4);
      const c2y = pt.y;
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
        Bracket.toggleLink(fromId, targetCard.dataset.id);
      }
      Bracket.drawLines();
    }

    document.addEventListener('pointermove', updateTemp);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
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

  removeLink(fromId, toId) {
    const from = APP_STATE.bracketData.find(n => n.id === fromId);
    if (!from || !Array.isArray(from.links)) return;
    from.links = from.links.filter(id => id !== toId);
    StorageService.save();
    Bracket.drawLines();
  },

  deleteNode(id, event) {
    if (event) event.stopPropagation();
    if (!confirm('Hapus kartu pertandingan ini?')) return;

    const node = APP_STATE.bracketData.find(n => n.id === id);
    if (node && node.matchId && APP_STATE.matchesData[node.matchId]) {
      delete APP_STATE.matchesData[node.matchId];
    }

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

    const d = Utils.formatShortDate(new Date());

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

  updateTrophy() {
    const canvas = document.getElementById('bracket-canvas');
    const trophy = document.getElementById('bracket-trophy-box');
    if (!canvas || !trophy) return;

    if (!APP_STATE.bracketData || APP_STATE.bracketData.length === 0) {
      trophy.style.display = 'none';
      return;
    }
    trophy.style.display = 'flex';

    const finals = APP_STATE.bracketData.filter(n => {
      const r = (n.round || '').toLowerCase().trim();
      return r.includes('final');
    });

    let target = finals.length
      ? finals.reduce((a, b) => (b.x > a.x ? b : a))
      : APP_STATE.bracketData.reduce((a, b) => (b.x > a.x ? b : a));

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

    trophy.dataset.fromId = finals.length ? target.id : '';
  },

  drawLines() {
    const canvas = document.getElementById('bracket-canvas');
    const svg = document.getElementById('bracket-svg');
    if (!canvas || !svg) return;

    svg.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('width', canvas.clientWidth);
    svg.setAttribute('height', canvas.clientHeight);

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

        const x1 = fromEl.offsetLeft + fromEl.offsetWidth;
        const y1 = fromEl.offsetTop + fromEl.offsetHeight / 2;
        const x2 = toEl.offsetLeft;
        const y2 = toEl.offsetTop + toEl.offsetHeight / 2;

        const midX = (x1 + x2) / 2;
        const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'rgba(251, 191, 36, 0.75)');
        path.setAttribute('stroke-width', '2.2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('marker-end', 'url(#bracket-arrow)');
        svg.appendChild(path);

        if (APP_STATE.isAdmin) {
          const hit = document.createElementNS(ns, 'circle');
          hit.setAttribute('cx', x2 - 8);
          hit.setAttribute('cy', y2);
          hit.setAttribute('r', 16);
          hit.setAttribute('fill', 'transparent');
          hit.style.pointerEvents = 'all';
          hit.style.cursor = 'pointer';

          let lastTap = 0;
          const disconnect = (ev) => {
            if (ev) ev.stopPropagation();
            if (APP_STATE.isAdmin) Bracket.removeLink(node.id, toId);
          };

          hit.addEventListener('dblclick', disconnect);
          hit.addEventListener('pointerup', (ev) => {
            const now = Date.now();
            if (now - lastTap < 350) {
              disconnect(ev);
              lastTap = 0;
            } else {
              lastTap = now;
            }
          });

          svg.appendChild(hit);
        }
      });
    });

    const trophy = document.getElementById('bracket-trophy-box');
    if (trophy && trophy.dataset.fromId) {
      const fromEl = canvas.querySelector(`.match-card[data-id="${trophy.dataset.fromId}"]`);
      if (fromEl) {
        const x1 = fromEl.offsetLeft + fromEl.offsetWidth;
        const y1 = fromEl.offsetTop + fromEl.offsetHeight / 2;
        const x2 = parseFloat(trophy.style.left || 0);
        const y2 = parseFloat(trophy.style.top || 0) + 55;
        const midX = (x1 + x2) / 2;
        const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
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

  openDetail(node) {
    const content = document.getElementById('bracket-detail-content');
    if (!content) return;
    const logoA = node.logoA || CONFIG.DEFAULT_LOGO;
    const logoB = node.logoB || CONFIG.DEFAULT_LOGO;

    let form = null;
    let category = 'sepakbola';
    if (node.matchId && APP_STATE.matchesData[node.matchId]) {
      const m = APP_STATE.matchesData[node.matchId];
      form = m.formation;
      category = m.category || 'sepakbola';
    }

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
        <img src="${Bracket.getTrophySrc()}" class="h-16 object-contain opacity-85" alt="Piala">
      </div>

      <div class="detail-pitch-wrap">
        <div class="pitch-container bracket-detail-pitch" id="bracket-detail-pitch"></div>
      </div>
    `;

    const pitchEl = document.getElementById('bracket-detail-pitch');
    if (pitchEl && window.Pitch) {
      Pitch.applyPitchBackground(pitchEl, category);
      pitchEl.innerHTML = '';
      const formData = form || Pitch.getDefaultFormation(category);
      (formData.A || []).forEach(p => pitchEl.appendChild(Pitch.createElement(p, 'A', false)));
      (formData.B || []).forEach(p => pitchEl.appendChild(Pitch.createElement(p, 'B', false)));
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
