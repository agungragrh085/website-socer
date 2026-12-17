window.Pitch = {
  getDefaultFormation(category = 'sepakbola') {
    if (category === 'futsal') {
      return {
        A: [
          { name: 'Kiper A', x: 50, y: 85, rating: '7.0' },
          { name: 'Anchor A', x: 50, y: 60, rating: '7.5' },
          { name: 'Flank Kiri A', x: 20, y: 45, rating: '7.2' },
          { name: 'Flank Kanan A', x: 80, y: 45, rating: '7.2' },
          { name: 'Pivot A', x: 50, y: 25, rating: '8.0' }
        ],
        B: [
          { name: 'Kiper B', x: 50, y: 15, rating: '7.0' },
          { name: 'Anchor B', x: 50, y: 40, rating: '7.5' },
          { name: 'Flank Kiri B', x: 20, y: 55, rating: '7.2' },
          { name: 'Flank Kanan B', x: 80, y: 55, rating: '7.2' },
          { name: 'Pivot B', x: 50, y: 75, rating: '8.0' }
        ]
      };
    }

    return {
      A: [
        { name: '23 L. Simón', x: 50, y: 92, rating: '6.5' },
        { name: '12 P. Porro', x: 15, y: 75, rating: '6.6' },
        { name: '22 P. Cubarsí', x: 38, y: 75, rating: '6.8' },
        { name: '14 A. Laporte', x: 62, y: 75, rating: '6.6' },
        { name: '24 M. Cucurella', x: 85, y: 75, rating: '6.7' },
        { name: '16 Rodri', x: 50, y: 60, rating: '6.6' },
        { name: '10 D. Olmo', x: 30, y: 45, rating: '6.9' },
        { name: '8 F. Ruiz', x: 70, y: 45, rating: '6.9' },
        { name: '19 L. Yamal', x: 15, y: 25, rating: '6.9' },
        { name: '21 M. Oyarzabal', x: 50, y: 25, rating: '6.9' },
        { name: '15 A. Baena', x: 85, y: 25, rating: '6.9' }
      ],
      B: [
        { name: '23 E. Martínez', x: 50, y: 8, rating: '7.0' },
        { name: '3 N. Tagliafico', x: 15, y: 25, rating: '6.5' },
        { name: '8 L. Martínez', x: 38, y: 25, rating: '6.5' },
        { name: '13 C. Romero', x: 62, y: 25, rating: '6.5' },
        { name: '4 G. Montiel', x: 85, y: 25, rating: '6.5' },
        { name: '15 N. González', x: 15, y: 45, rating: '6.5' },
        { name: '20 A. Mac Allister', x: 38, y: 45, rating: '6.5' },
        { name: '24 E. Fernández', x: 62, y: 45, rating: '6.5' },
        { name: '7 R. De Paul', x: 85, y: 45, rating: '6.5' },
        { name: '9 J. Álvarez', x: 35, y: 65, rating: '6.5' },
        { name: '10 L. Messi', x: 65, y: 65, rating: '6.5' }
      ]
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

    pitch.innerHTML = '';
    APP_STATE.tempFormation.A.forEach((p, idx) => {
      pitch.appendChild(Pitch.createElement(p, 'A', true, idx));
    });
    APP_STATE.tempFormation.B.forEach((p, idx) => {
      pitch.appendChild(Pitch.createElement(p, 'B', true, idx));
    });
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
    const defaultY = team === 'A' ? 90 : 10;
    APP_STATE.tempFormation[team].push({ name: 'Pemain Baru', x: 50, y: defaultY, rating: '6.0' });
    Pitch.renderAdmin();
  },

  removePlayer(team, index) {
    APP_STATE.tempFormation[team].splice(index, 1);
    Pitch.renderAdmin();
  }
};
