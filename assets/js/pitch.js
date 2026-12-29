window.Pitch = {
  FOOTBALL_TEMPLATES: {
    '4-3-3': {
      positions: [
        { x: 50, y: 90 },
        { x: 15, y: 79 }, { x: 38, y: 80 }, { x: 62, y: 80 }, { x: 85, y: 79 },
        { x: 25, y: 69 }, { x: 50, y: 70 }, { x: 75, y: 69 },
        { x: 18, y: 59 }, { x: 50, y: 58 }, { x: 82, y: 59 }
      ]
    },
    '4-4-2': {
      positions: [
        { x: 50, y: 90 },
        { x: 15, y: 79 }, { x: 38, y: 80 }, { x: 62, y: 80 }, { x: 85, y: 79 },
        { x: 15, y: 68 }, { x: 38, y: 69 }, { x: 62, y: 69 }, { x: 85, y: 68 },
        { x: 36, y: 58 }, { x: 64, y: 58 }
      ]
    },
    '3-5-2': {
      positions: [
        { x: 50, y: 90 },
        { x: 25, y: 80 }, { x: 50, y: 81 }, { x: 75, y: 80 },
        { x: 14, y: 69 }, { x: 32, y: 70 }, { x: 50, y: 71 }, { x: 68, y: 70 }, { x: 86, y: 69 },
        { x: 36, y: 58 }, { x: 64, y: 58 }
      ]
    },
    '4-2-2-2': {
      positions: [
        { x: 50, y: 90 },
        { x: 15, y: 79 }, { x: 38, y: 80 }, { x: 62, y: 80 }, { x: 85, y: 79 },
        { x: 34, y: 70 }, { x: 66, y: 70 },
        { x: 20, y: 61 }, { x: 80, y: 61 },
        { x: 38, y: 53 }, { x: 62, y: 53 }
      ]
    }
  },

  FUTSAL_TEMPLATES: {
    '1-2-1': {
      positions: [
        { x: 50, y: 88 },
        { x: 50, y: 73 },
        { x: 22, y: 61 }, { x: 78, y: 61 },
        { x: 50, y: 55 }
      ]
    },
    '2-2': {
      positions: [
        { x: 50, y: 88 },
        { x: 30, y: 72 }, { x: 70, y: 72 },
        { x: 34, y: 56 }, { x: 66, y: 56 }
      ]
    },
    '2-1-1': {
      positions: [
        { x: 50, y: 88 },
        { x: 25, y: 74 }, { x: 75, y: 74 },
        { x: 50, y: 65 },
        { x: 50, y: 55 }
      ]
    }
  },

  getTemplatesForCategory(category) {
    return category === 'futsal' ? Pitch.FUTSAL_TEMPLATES : Pitch.FOOTBALL_TEMPLATES;
  },

  getDefaultTemplateKey(category) {
    return category === 'futsal' ? '1-2-1' : '4-3-3';
  },

  mirrorY(pos) {
    return { x: pos.x, y: 100 - pos.y };
  },

  // Tim A = ATAS (dicerminkan), Tim B = BAWAH (posisi dasar)
  getDefaultFormation(category = 'sepakbola') {
    const isFutsal = category === 'futsal';
    const tplKey = Pitch.getDefaultTemplateKey(category);
    const templates = Pitch.getTemplatesForCategory(category);
    const tpl = templates[tplKey].positions;

    if (isFutsal) {
      const namesA = ['Kiper A', 'Anchor A', 'Flank Kiri A', 'Flank Kanan A', 'Pivot A'];
      const namesB = ['Kiper B', 'Anchor B', 'Flank Kiri B', 'Flank Kanan B', 'Pivot B'];

      return {
        templateName: tplKey,
        templateNameA: tplKey,
        templateNameB: tplKey,
        // Tim A di ATAS (mirror), Tim B di BAWAH (base)
        A: tpl.map((pos, i) => {
          const m = Pitch.mirrorY(pos);
          return { name: namesA[i], x: m.x, y: m.y, rating: '7.0' };
        }),
        B: tpl.map((pos, i) => ({
          name: namesB[i], x: pos.x, y: pos.y, rating: '7.0'
        }))
      };
    }

    const namesA = ['Kiper A', 'Bek Kiri A', 'Bek Tengah A1', 'Bek Tengah A2', 'Bek Kanan A', 'Gelandang A1', 'Gelandang A2', 'Gelandang A3', 'Sayap Kiri A', 'Striker A', 'Sayap Kanan A'];
    const namesB = ['Kiper B', 'Bek Kiri B', 'Bek Tengah B1', 'Bek Tengah B2', 'Bek Kanan B', 'Gelandang B1', 'Gelandang B2', 'Gelandang B3', 'Sayap Kiri B', 'Striker B', 'Sayap Kanan B'];

    return {
      templateName: tplKey,
      templateNameA: tplKey,
      templateNameB: tplKey,
      A: tpl.map((pos, i) => {
        const m = Pitch.mirrorY(pos);
        return { name: namesA[i], x: m.x, y: m.y, rating: '6.8' };
      }),
      B: tpl.map((pos, i) => ({
        name: namesB[i], x: pos.x, y: pos.y, rating: '6.8'
      }))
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
  },

  persistFormationToMatch() {
    if (!APP_STATE.currentMatchId) return;
    const match = APP_STATE.matchesData[APP_STATE.currentMatchId];
    if (!match) return;
    const copy = JSON.parse(JSON.stringify(APP_STATE.tempFormation));
    copy.templateNameA = APP_STATE.currentFormationTemplateA || copy.templateNameA || '4-3-3';
    copy.templateNameB = APP_STATE.currentFormationTemplateB || copy.templateNameB || '4-3-3';
    copy.templateName = copy.templateNameA;
    match.formation = copy;
    StorageService.save();
  },

  applyFormationTemplate(templateKey, team = 'BOTH') {
    const cat = Pitch.getCurrentCategory();
    const templates = Pitch.getTemplatesForCategory(cat);
    const tpl = templates[templateKey];
    if (!tpl) return;

    const targetCount = cat === 'futsal' ? 5 : 11;
    const teams = team === 'BOTH' ? ['A', 'B'] : [team];

    teams.forEach(t => {
      if (t === 'A') APP_STATE.currentFormationTemplateA = templateKey;
      else APP_STATE.currentFormationTemplateB = templateKey;

      if (!Array.isArray(APP_STATE.tempFormation[t])) APP_STATE.tempFormation[t] = [];

      while (APP_STATE.tempFormation[t].length < targetCount) {
        APP_STATE.tempFormation[t].push({
          name: `Pemain ${t}${APP_STATE.tempFormation[t].length + 1}`,
          x: 50,
          y: t === 'A' ? 40 : 60,
          rating: '6.5'
        });
      }
      if (APP_STATE.tempFormation[t].length > targetCount) {
        APP_STATE.tempFormation[t] = APP_STATE.tempFormation[t].slice(0, targetCount);
      }

      APP_STATE.tempFormation[t].forEach((player, idx) => {
        const base = tpl.positions[idx] || tpl.positions[tpl.positions.length - 1];
        // Tim A = ATAS (mirror), Tim B = BAWAH (base)
        const target = t === 'A' ? Pitch.mirrorY(base) : base;
        player.x = target.x;
        player.y = target.y;
      });
    });

    APP_STATE.tempFormation.templateNameA = APP_STATE.currentFormationTemplateA || Pitch.getDefaultTemplateKey(cat);
    APP_STATE.tempFormation.templateNameB = APP_STATE.currentFormationTemplateB || Pitch.getDefaultTemplateKey(cat);
    APP_STATE.tempFormation.templateName = APP_STATE.tempFormation.templateNameA;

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

  renderFormationTemplateBar(category) {
    const bar = document.getElementById('formation-template-bar');
    if (!bar) return;

    const templates = Pitch.getTemplatesForCategory(category);
    const keys = Object.keys(templates);

    const activeA = APP_STATE.currentFormationTemplateA || keys[0];
    const activeB = APP_STATE.currentFormationTemplateB || keys[0];

    const buildRow = (team, label, activeKey, colorClass) => {
      const btns = keys.map(k => {
        const isActive = k === activeKey;
        return `<button type="button" data-formation-team="${team}" data-formation-tpl="${k}" onclick="Pitch.applyFormationTemplate('${k}','${team}')"
          class="px-2.5 py-1 rounded-lg border text-[11px] font-bold transition ${isActive ? 'bg-amber-500 text-black border-amber-400' : 'bg-[#0f172a] text-gray-300 border-slate-700'}">${k}</button>`;
      }).join('');

      return `
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-[11px] font-bold ${colorClass} min-w-[46px]">${label}:</span>
          ${btns}
        </div>
      `;
    };

    bar.innerHTML = `
      ${buildRow('A', 'Tim A', activeA, 'text-emerald-400')}
      ${buildRow('B', 'Tim B', activeB, 'text-sky-400')}
    `;
  },

  updateTemplateButtonsUI() {
    const cat = Pitch.getCurrentCategory();
    const defTpl = Pitch.getDefaultTemplateKey(cat);
    const activeA = APP_STATE.currentFormationTemplateA || defTpl;
    const activeB = APP_STATE.currentFormationTemplateB || defTpl;

    document.querySelectorAll('[data-formation-tpl]').forEach(btn => {
      const team = btn.getAttribute('data-formation-team');
      const tpl = btn.getAttribute('data-formation-tpl');
      const isActive = team === 'A' ? tpl === activeA : tpl === activeB;

      btn.classList.toggle('bg-amber-500', isActive);
      btn.classList.toggle('text-black', isActive);
      btn.classList.toggle('border-amber-400', isActive);
      btn.classList.toggle('bg-[#0f172a]', !isActive);
      btn.classList.toggle('text-gray-300', !isActive);
      btn.classList.toggle('border-slate-700', !isActive);
    });

    const badgeA = document.getElementById('admin-formationA-badge');
    const badgeB = document.getElementById('admin-formationB-badge');
    if (badgeA) badgeA.innerText = activeA;
    if (badgeB) badgeB.innerText = activeB;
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

    Pitch.renderFormationTemplateBar(cat);

    pitch.innerHTML = '';
    APP_STATE.tempFormation.A.forEach((p, idx) => pitch.appendChild(Pitch.createElement(p, 'A', true, idx)));
    APP_STATE.tempFormation.B.forEach((p, idx) => pitch.appendChild(Pitch.createElement(p, 'B', true, idx)));
    Pitch.updateTemplateButtonsUI();
  },

  createElement(player, team, isAdminView, index) {
    const escAttr = (v) => String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const escText = (v) => String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const div = document.createElement('div');
    div.className = `player-dot team-${team.toLowerCase()}`;
    div.style.left = player.x + '%';
    div.style.top = player.y + '%';

    let labelContent;
    if (isAdminView) {
      labelContent = `
        <input class="player-rating-input" type="text" value="${escAttr(player.rating || '6.5')}" placeholder="6.5">
        <input class="player-name-input" type="text" value="${escAttr(player.name || '')}" placeholder="Nama">
      `;
    } else {
      labelContent = `
        <span class="player-rating">${escText(player.rating || '6.5')}</span>
        <span>${escText(player.name || '')}</span>
      `;
    }

    let inner = `<img src="${CONFIG.AVATAR_URL}" class="player-avatar" alt="avatar">
      <div class="player-label ${isAdminView ? 'editable' : ''}">
        ${labelContent}
      </div>`;

    if (isAdminView) {
      inner += `<div class="delete-btn" onclick="event.stopPropagation(); Pitch.removePlayer('${team}', ${index})"><i class="fa-solid fa-xmark"></i></div>`;
    }
    div.innerHTML = inner;

    if (isAdminView) {
      const nameInput = div.querySelector('.player-name-input');
      const ratingInput = div.querySelector('.player-rating-input');

      const schedulePersist = () => {
        clearTimeout(Pitch._persistTimer);
        Pitch._persistTimer = setTimeout(() => Pitch.persistFormationToMatch(), 300);
      };

      const bindInput = (input, field) => {
        if (!input) return;
        input.addEventListener('input', () => {
          APP_STATE.tempFormation[team][index][field] = input.value;
          schedulePersist();
        });
        input.addEventListener('change', () => {
          APP_STATE.tempFormation[team][index][field] = input.value;
          Pitch.persistFormationToMatch();
        });
        input.addEventListener('pointerdown', (e) => e.stopPropagation());
        input.addEventListener('mousedown', (e) => e.stopPropagation());
        input.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
      };

      bindInput(nameInput, 'name');
      bindInput(ratingInput, 'rating');

      div.addEventListener('pointerdown', (e) => {
        if (e.target.closest('input, .delete-btn')) return;
        Pitch.startPointer(e, div, team, index, document.getElementById('admin-pitch'));
      });
    }

    return div;
  },

  startPointer(e, element, team, index, container) {
    if (e.target.closest('input, .delete-btn')) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;

    function onMove(ev) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      moved = true;

      const rect = container.getBoundingClientRect();
      let x = ((ev.clientX - rect.left) / rect.width) * 100;
      let y = ((ev.clientY - rect.top) / rect.height) * 100;
      x = Math.max(5, Math.min(95, x));
      y = Math.max(5, Math.min(95, y));

      element.style.left = x + '%';
      element.style.top = y + '%';
      APP_STATE.tempFormation[team][index].x = Math.round(x);
      APP_STATE.tempFormation[team][index].y = Math.round(y);
    }

    function onUp() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      if (moved) Pitch.persistFormationToMatch();
    }

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  },

  addPlayer(team) {
    const defaultY = team === 'A' ? 20 : 80;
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
