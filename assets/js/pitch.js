window.Pitch = {
  // Koordinat aman: Tim A di y 56-90, Tim B dicerminkan jadi y 10-44 (tidak tabrakan)
  FOOTBALL_TEMPLATES: {
    '4-3-3': {
      positions: [
        { x: 50, y: 90 }, // GK
        { x: 15, y: 79 }, { x: 38, y: 80 }, { x: 62, y: 80 }, { x: 85, y: 79 }, // Bek 4
        { x: 25, y: 69 }, { x: 50, y: 70 }, { x: 75, y: 69 }, // Gelandang 3
        { x: 18, y: 59 }, { x: 50, y: 58 }, { x: 82, y: 59 } // Penyerang 3
      ]
    },
    '4-4-2': {
      positions: [
        { x: 50, y: 90 }, // GK
        { x: 15, y: 79 }, { x: 38, y: 80 }, { x: 62, y: 80 }, { x: 85, y: 79 }, // Bek 4
        { x: 15, y: 68 }, { x: 38, y: 69 }, { x: 62, y: 69 }, { x: 85, y: 68 }, // Gelandang 4
        { x: 36, y: 58 }, { x: 64, y: 58 } // Penyerang 2
      ]
    },
    '3-5-2': {
      positions: [
        { x: 50, y: 90 }, // GK
        { x: 25, y: 80 }, { x: 50, y: 81 }, { x: 75, y: 80 }, // Bek 3
        { x: 14, y: 69 }, { x: 32, y: 70 }, { x: 50, y: 71 }, { x: 68, y: 70 }, { x: 86, y: 69 }, // Gelandang 5
        { x: 36, y: 58 }, { x: 64, y: 58 } // Penyerang 2
      ]
    }
  },

  mirrorForTeamB(pos) {
    return { x: pos.x, y: 100 - pos.y };
  },

  getDefaultFormation(category = 'sepakbola') {
    if (category === 'futsal') {
      return {
        templateName: 'Futsal',
        A: [
          { name: 'Kiper A', x: 50, y: 88, rating: '7.0' },
          { name: 'Anchor A', x: 50, y: 72, rating: '7.5' },
          { name: 'Flank Kiri A', x: 22, y: 61, rating: '7.2' },
          { name: 'Flank Kanan A', x: 78, y: 61, rating: '7.2' },
          { name: 'Pivot A', x: 50, y: 56, rating: '8.0' }
        ],
        B: [
          { name: 'Kiper B', x: 50, y: 12, rating: '7.0' },
          { name: 'Anchor B', x: 50, y: 28, rating: '7.5' },
          { name: 'Flank Kiri B', x: 22, y: 39, rating: '7.2' },
          { name: 'Flank Kanan B', x: 78, y: 39, rating: '7.2' },
          { name: 'Pivot B', x: 50, y: 44, rating: '8.0' }
        ]
      };
    }

    const tpl = Pitch.FOOTBALL_TEMPLATES['4-3-3'].positions;
    const namesA = ['Kiper A', 'Bek Kiri A', 'Bek Tengah A1', 'Bek Tengah A2', 'Bek Kanan A', 'Gelandang A1', 'Gelandang A2', 'Gelandang A3', 'Sayap Kiri A', 'Striker A', 'Sayap Kanan A'];
    const namesB = ['Kiper B', 'Bek Kiri B', 'Bek Tengah B1', 'Bek Tengah B2', 'Bek Kanan B', 'Gelandang B1', 'Gelandang B2', 'Gelandang B3', 'Sayap Kiri B', 'Striker B', 'Sayap Kanan B'];

    return {
      templateName: '4-3-3',
      A: tpl.map((pos, i) => ({ name: namesA[i], x: pos.x, y: pos.y, rating: '6.8' })),
      B: tpl.map((pos, i) => {
        const m = Pitch.mirrorForTeamB(pos);
        return { name: namesB[i], x: m.x, y: m.y, rating: '6.8' };
      })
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
    element.classList.toggle('futsal-pitch', category === 'futsal');
    element.classList.toggle('sepakbola-pitch', category !== 'futsal');
  },

  persistFormationToMatch() {
    if (!APP_STATE.currentMatchId) return;
    const match = APP_STATE.matchesData[APP_STATE.currentMatchId];
    if (!match) return;
    match.formation = JSON.parse(JSON.stringify(APP_STATE.tempFormation));
    StorageService.save();
  },

  applyFormationTemplate(templateKey) {
    const tpl = Pitch.FOOTBALL_TEMPLATES[templateKey];
    if (!tpl) return;

    APP_STATE.currentFormationTemplate = templateKey;

    ['A', 'B'].forEach(team => {
      if (!Array.isArray(APP_STATE.tempFormation[team])) APP_STATE.tempFormation[team] = [];

      // Pastikan jumlah pemain 11, kalau kurang tambahkan
      while (APP_STATE.tempFormation[team].length < 11) {
        APP_STATE.tempFormation[team].push({ name: 'Pemain Baru', x: 50, y: team === 'A' ? 60 : 40, rating: '6.5' });
      }

      APP_STATE.tempFormation[team].forEach((player, idx) => {
        const base = tpl.positions[idx] || tpl.positions[tpl.positions.length - 1];
        const target = team === 'A' ? base : Pitch.mirrorForTeamB(base);
        player.x = target.x;
        player.y = target.y;
      });
    });

    Pitch.persistFormationToMatch();
    Pitch.animateAdminPitchToFormation();
    Pitch.updateTemplateButtonsUI();
  },

  animateAdminPitchToFormation() {
    const pitch = document.getElementById('admin-pitch');
    if (!pitch) return;

    const dots = pitch.querySelectorAll('.player-dot');
    const total = APP_STATE.tempFormation.A.length + APP_STATE.tempFormation.B.length;

    if (dots.length === total) {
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
          Pitch.persistFormationToMatch();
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
      x = Math.max(6, Math.min(94, x));
      y = Math.max(6, Math.min(94, y));

      element.style.left = x + '%';
      element.style.top = y + '%';
      APP_STATE.tempFormation[team][index].x = Math.round(x);
      APP_STATE.tempFormation[team][index].y = Math.round(y);
    }

    function onUp() {
      Pitch.persistFormationToMatch();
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
    const defaultY = team === 'A' ? 85 : 15;
    APP_STATE.tempFormation[team].push({ name: 'Pemain Baru', x: 50, y: defaultY, rating: '6.0' });
    Pitch.persistFormationToMatch();
    Pitch.renderAdmin();
  },

  removePlayer(team, index) {
    APP_STATE.tempFormation[team].splice(index, 1);
    Pitch.persistFormationToMatch();
    Pitch.renderAdmin();
  }
};
