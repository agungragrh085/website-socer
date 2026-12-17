window.Pitch = {
  // 3 template formasi sepakbola populer (koordinat setengah lapangan, Tim A menyerang ke atas)
  FOOTBALL_TEMPLATES: {
    '4-3-3': {
      label: '4-3-3',
      positions: [
        // Kiper
        { x: 50, y: 91 },
        // Bek 4
        { x: 15, y: 77 }, { x: 38, y: 78 }, { x: 62, y: 78 }, { x: 85, y: 77 },
        // Gelandang 3
        { x: 25, y: 65 }, { x: 50, y: 67 }, { x: 75, y: 65 },
        // Penyerang 3
        { x: 18, y: 54 }, { x: 50, y: 53 }, { x: 82, y: 54 }
      ]
    },
    '4-4-2': {
      label: '4-4-2',
      positions: [
        // Kiper
        { x: 50, y: 91 },
        // Bek 4
        { x: 15, y: 77 }, { x: 38, y: 78 }, { x: 62, y: 78 }, { x: 85, y: 77 },
        // Gelandang 4
        { x: 15, y: 64 }, { x: 38, y: 65 }, { x: 62, y: 65 }, { x: 85, y: 64 },
        // Penyerang 2
        { x: 36, y: 53 }, { x: 64, y: 53 }
      ]
    },
    '3-5-2': {
      label: '3-5-2',
      positions: [
        // Kiper
        { x: 50, y: 91 },
        // Bek 3
        { x: 25, y: 78 }, { x: 50, y: 79 }, { x: 75, y: 78 },
        // Gelandang 5
        { x: 16, y: 64 }, { x: 33, y: 65 }, { x: 50, y: 66 }, { x: 67, y: 65 }, { x: 84, y: 64 },
        // Penyerang 2
        { x: 36, y: 53 }, { x: 64, y: 53 }
      ]
    }
  },

  // Konversi posisi Tim A ke Tim B (dicerminkan ke atas)
  mirrorForTeamB(pos) {
    return { x: pos.x, y: 100 - pos.y };
  },

  getDefaultFormation(category = 'sepakbola') {
    if (category === 'futsal') {
      return {
        A: [
          { name: 'Kiper A', x: 50, y: 88, rating: '7.0' },
          { name: 'Anchor A', x: 50, y: 68, rating: '7.5' },
          { name: 'Flank Kiri A', x: 22, y: 56, rating: '7.2' },
          { name: 'Flank Kanan A', x: 78, y: 56, rating: '7.2' },
          { name: 'Pivot A', x: 50, y: 53, rating: '8.0' }
        ],
        B: [
          { name: 'Kiper B', x: 50, y: 12, rating: '7.0' },
          { name: 'Anchor B', x: 50, y: 32, rating: '7.5' },
          { name: 'Flank Kiri B', x: 22, y: 44, rating: '7.2' },
          { name: 'Flank Kanan B', x: 78, y: 44, rating: '7.2' },
          { name: 'Pivot B', x: 50, y: 47, rating: '8.0' }
        ],
        templateName: 'Futsal'
      };
    }

    // Default sepakbola pakai 4-3-3 yang sudah rapi
    const tplA = Pitch.FOOTBALL_TEMPLATES['4-3-3'].positions;
    const tplB = tplA.map(p => Pitch.mirrorForTeamB(p));

    const namesA = ['Kiper A', 'Bek Kiri A', 'Bek Tengah A1', 'Bek Tengah A2', 'Bek Kanan A', 'Gelandang A1', 'Gelandang A2', 'Gelandang A3', 'Sayap Kiri A', 'Striker A', 'Sayap Kanan A'];
    const namesB = ['Kiper B', 'Bek Kiri B', 'Bek Tengah B1', 'Bek Tengah B2', 'Bek Kanan B', 'Gelandang B1', 'Gelandang B2', 'Gelandang B3', 'Sayap Kiri B', 'Striker B', 'Sayap Kanan B'];

    return {
      A: tplA.map((pos, i) => ({ name: namesA[i] || `Pemain A${i+1}`, x: pos.x, y: pos.y, rating: '6.8' })),
      B: tplB.map((pos, i) => ({ name: namesB[i] || `Pemain B${i+1}`, x: pos.x, y: pos.y, rating: '6.8' })),
      templateName: '4-3-3'
    };
  },

  getCurrentCategory() {
    const select = document.getElementById('input-category');
    if (select && select.value) return select.value;
    const match = APP_STATE.matchesData && APP_STATE.matchesData[APP_STATE.currentMatchId];
    if (match && match.category) return match.category;
    if (APP_STATE.currentCategory === 'futsal') return 'futsal';
    return 'sepakbola';
  },

  applyPitchBackground(element, category) {
    if (!element) return;
    const isFutsal = category === 'futsal';
    element.classList.toggle('futsal-pitch', isFutsal);
    element.classList.toggle('sepakbola-pitch', !isFutsal);
  },

  // ==== TERAPKAN TEMPLATE FORMASI + ANIMASI HALUS ====
  applyFormationTemplate(templateKey) {
    const tpl = Pitch.FOOTBALL_TEMPLATES[templateKey];
    if (!tpl) return;

    APP_STATE.currentFormationTemplate = templateKey;

    ['A', 'B'].forEach(team => {
      const players = APP_STATE.tempFormation[team] || [];
      players.forEach((player, idx) => {
        const basePos = tpl.positions[idx] || tpl.positions[tpl.positions.length - 1];
        const targetPos = team === 'A' ? basePos : Pitch.mirrorForTeamB(basePos);
        player.x = targetPos.x;
        player.y = targetPos.y;
      });
    });

    // Animasikan elemen DOM yang sudah ada (tidak hapus-recreate agar transisi jalan)
    Pitch.animateAdminPitchToFormation();
    Pitch.updateTemplateButtonsUI();
  },

  animateAdminPitchToFormation() {
    const pitch = document.getElementById('admin-pitch');
    if (!pitch) return;

    const dots = pitch.querySelectorAll('.player-dot');
    // Jika jumlah elemen DOM sama dengan data, cukup geser dengan transition CSS
    if (dots.length === (APP_STATE.tempFormation.A.length + APP_STATE.tempFormation.B.length)) {
      let idx = 0;
      ['A', 'B'].forEach(team => {
        APP_STATE.tempFormation[team].forEach(player => {
          const dot = dots[idx++];
          if (dot) {
            dot.style.left = player.x + '%';
            dot.style.top = player.y + '%';
          }
        });
      });
    } else {
      Pitch.renderAdmin();
    }
  },

  updateTemplateButtonsUI() {
    const active = APP_STATE.currentFormationTemplate || '4-3-3';
    document.querySelectorAll('[data-formation-tpl]').forEach(btn => {
      const isActive = btn.getAttribute('data-formation-tpl') === active;
      btn.classList.toggle('bg-amber-500', isActive);
      btn.classList.toggle('text-black', isActive);
      btn.classList.toggle('border-amber-400', isActive);
      btn.classList.toggle('bg-[#0f172a]', !isActive);
      btn.classList.toggle('text-gray-300', !isActive);
      btn.classList.toggle('border-gray-600', !isActive);
    });

    const labelA = document.getElementById('admin-formation-label');
    if (labelA) labelA.innerText = active;
  },

  renderUser(formation, category) {
    const pitch = document.getElementById('user-pitch');
    if (!pitch) return;
    const cat = category || Pitch.getCurrentCategory();
    Pitch.applyPitchBackground(pitch, cat);

    pitch.innerHTML = '';
    const form = formation || Pitch.getDefaultFormation(cat);
    (form.A || []).forEach(p => pitch.appendChild(Pitch.createElement(p, 'A', false)));
    (form.B || []).forEach(p => pitch.appendChild(Pitch.createElement(p, 'B', false)));
  },

  renderAdmin(category) {
    const pitch = document.getElementById('admin-pitch');
    if (!pitch) return;
    const cat = category || Pitch.getCurrentCategory();
    Pitch.applyPitchBackground(pitch, cat);

    const tplBar = document.getElementById('formation-template-bar');
    if (tplBar) {
      tplBar.classList.toggle('hidden', cat !== 'sepakbola');
      tplBar.classList.toggle('flex', cat === 'sepakbola');
    }

    pitch.innerHTML = '';
    APP_STATE.tempFormation.A.forEach((p, idx) => {
      pitch.appendChild(Pitch.createElement(p, 'A', true, idx));
    });
    APP_STATE.tempFormation.B.forEach((p, idx) => {
      pitch.appendChild(Pitch.createElement(p, 'B', true, idx));
    });

    Pitch.updateTemplateButtonsUI();
  },

  createElement(player, team, isAdminView, index) {
    const div = document.createElement('div');
    div.className = `player-dot team-${team.toLowerCase()}`;
    div.style.left = player.x + '%';
    div.style.top = player.y + '%';

    let inner = `<img src="${CONFIG.AVATAR_URL}" class="player-avatar" alt="avatar">
      <div class="player-label">
        <span class="player-rating">${player.rating || '6.5'}</span>
        <span>${player.name}</span>
      </div>`;

    if (isAdminView) {
      inner += `<div class="delete-btn" onclick="event.stopPropagation(); Pitch.removePlayer('${team}', ${index})"><i class="fa-solid fa-xmark"></i></div>`;
    }
    div.innerHTML = inner;

    if (isAdminView) {
      div.addEventListener('dblclick', (e) => {
        if (e.target.closest('.delete-btn')) return;
        const newName = prompt('Ubah nama pemain:', player.name);
        if (newName !== null && newName.trim() !== '') {
          APP_STATE.tempFormation[team][index].name = newName.trim();
          Pitch.renderAdmin();
        }
      });

      div.addEventListener('mousedown', (e) => Pitch.startDrag(e, div, team, index, document.getElementById('admin-pitch')));
      div.addEventListener('touchstart', (e) => Pitch.startDrag(e, div, team, index, document.getElementById('admin-pitch')), { passive: false });
    }
    return div;
  },

  startDrag(e, element, team, index, container) {
    if (e.target.closest('.delete-btn')) return;
    e.preventDefault();

    function onMove(moveEvent) {
      const rect = container.getBoundingClientRect();
      let clientX, clientY;
      if (moveEvent.type === 'mousemove') {
        clientX = moveEvent.clientX;
        clientY = moveEvent.clientY;
      } else {
        clientX = moveEvent.touches[0].clientX;
        clientY = moveEvent.touches[0].clientY;
      }

      let x = ((clientX - rect.left) / rect.width) * 100;
      let y = ((clientY - rect.top) / rect.height) * 100;
      x = Math.max(5, Math.min(95, x));
      y = Math.max(5, Math.min(95, y));

      element.style.left = x + '%';
      element.style.top = y + '%';
      APP_STATE.tempFormation[team][index].x = Math.round(x);
      APP_STATE.tempFormation[team][index].y = Math.round(y);
    }

    function onUp() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onUp);
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onUp);
  },

  addPlayer(team) {
    const defaultY = team === 'A' ? 88 : 12;
    APP_STATE.tempFormation[team].push({ name: 'Pemain Baru', x: 50, y: defaultY, rating: '6.0' });
    Pitch.renderAdmin();
  },

  removePlayer(team, index) {
    APP_STATE.tempFormation[team].splice(index, 1);
    Pitch.renderAdmin();
  }
};
