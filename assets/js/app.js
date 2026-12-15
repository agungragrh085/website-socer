window.App = {
  init() {
    StorageService.load();
    App.bindGlobalErrors();
    Admin.syncAdminUI();
    App.switchPage('landing');

    setInterval(() => {
      if (!document.getElementById('page-landing').classList.contains('hide')) {
        Matches.renderLanding();
      } else if (!document.getElementById('page-history').classList.contains('hide')) {
        Matches.renderHistory();
      }
    }, 60000);
  },

  bindGlobalErrors() {
    window.addEventListener('error', (ev) => {
      console.error('[Global Error]', ev.error || ev.message);
    });
    window.addEventListener('unhandledrejection', (ev) => {
      console.error('[Unhandled Promise]', ev.reason);
    });
  },

  // === TAMBAHAN: fix error tombol Keluar ===
  logoutAdmin() {
    if (window.Admin && typeof Admin.logout === 'function') {
      Admin.logout();
    }
  },

  switchPage(page) {
    ['landing', 'bracket', 'history', 'user', 'admin'].forEach(p => {
      const el = document.getElementById(`page-${p}`);
      if (el) el.classList.add('hide');
    });
    ['live', 'sepakbola', 'futsal', 'bracket', 'history'].forEach(t => {
      const el = document.getElementById(`nav-${t}`);
      if (el) el.classList.remove('active');
    });

    const target = document.getElementById(`page-${page}`);
    if (target) target.classList.remove('hide');

    if (page === 'landing') {
      const nav = document.getElementById('nav-live');
      if (nav) nav.classList.add('active');
      Matches.renderLanding();
    } else if (page === 'bracket') {
      const nav = document.getElementById('nav-bracket');
      if (nav) nav.classList.add('active');

      // ==== DIPERBARUI UNTUK BAGAN FREE-CANVAS ====
      if (window.Bracket) {
        Bracket.connectingFrom = null;
        Bracket.render();
      }
      // ============================================
    } else if (page === 'history') {
      const nav = document.getElementById('nav-history');
      if (nav) nav.classList.add('active');
      Matches.renderHistory();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  filterCategory(cat) {
    APP_STATE.currentCategory = cat;
    ['live', 'sepakbola', 'futsal'].forEach(c => {
      const el = document.getElementById(`cat-${c}`);
      if (!el) return;
      el.classList.remove('opacity-100');
      el.classList.add('opacity-60');
      const circle = el.querySelector('div');
      if (circle) {
        circle.classList.remove('bg-amber-500');
        circle.classList.add('bg-gray-700');
        circle.classList.remove('text-black');
        circle.classList.add('text-white');
      }
    });

    const active = document.getElementById(`cat-${cat}`);
    if (active) {
      active.classList.remove('opacity-60');
      active.classList.add('opacity-100');
      const circle = active.querySelector('div');
      if (circle) {
        circle.classList.remove('bg-gray-700');
        circle.classList.add('bg-amber-500');
        circle.classList.remove('text-white');
        circle.classList.add('text-black');
      }
    }
    App.switchPage('landing');
  },

  openMatch(matchId) {
    const data = APP_STATE.matchesData[matchId];
    if (!data) return alert('Data pertandingan tidak ditemukan!');
    APP_STATE.currentMatchId = matchId;

    const status = Utils.getAutoStatus(data);
    const timeStart = Utils.formatTime(data.scheduleStart);
    const timeEnd = Utils.formatTime(data.scheduleEnd);
    const matchDate = Utils.formatDate(data.scheduleStart);
    const trophySrc = data.trophyImg || CONFIG.DEFAULT_TROPHY;

    if (APP_STATE.isAdmin) {
      document.getElementById('active-match-id').value = matchId;
      document.getElementById('input-competition').value = data.competition;
      document.getElementById('input-schedule-start').value = data.scheduleStart || '';
      document.getElementById('input-schedule-end').value = data.scheduleEnd || '';
      document.getElementById('input-category').value = data.category || 'sepakbola';
      document.getElementById('input-teamA').value = data.teamA;
      document.getElementById('input-scoreA').value = data.scoreA;
      document.getElementById('input-teamB').value = data.teamB;
      document.getElementById('input-scoreB').value = data.scoreB;

      ['input-logoA', 'input-logoB', 'input-comp-logo', 'input-trophy'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });

      if (!data.formation || (data.formation.A.length === 0 && data.formation.B.length === 0)) {
        APP_STATE.tempFormation = Pitch.getDefaultFormation(data.category);
      } else {
        APP_STATE.tempFormation = JSON.parse(JSON.stringify(data.formation));
      }

      document.getElementById('admin-teamA-label').innerText = data.teamA;
      document.getElementById('admin-teamB-label').innerText = data.teamB;
      Pitch.renderAdmin();
      App.switchPage('admin');
    } else {
      document.getElementById('user-comp-logo').src = data.compLogo || '';
      document.getElementById('user-competition').innerText = data.competition;
      document.getElementById('user-date').innerText = matchDate;
      document.getElementById('user-trophy').src = trophySrc;
      document.getElementById('user-teamA').innerText = data.teamA;
      document.getElementById('user-logoA').src = data.logoA || CONFIG.DEFAULT_LOGO;
      document.getElementById('user-teamA-sm').innerText = data.teamA;
      document.getElementById('user-logoA-sm').src = data.logoA || CONFIG.DEFAULT_LOGO;
      document.getElementById('user-score').innerText = `${data.scoreA} - ${data.scoreB}`;
      document.getElementById('user-teamB').innerText = data.teamB;
      document.getElementById('user-logoB').src = data.logoB || CONFIG.DEFAULT_LOGO;
      document.getElementById('user-teamB-sm').innerText = data.teamB;
      document.getElementById('user-logoB-sm').src = data.logoB || CONFIG.DEFAULT_LOGO;
      document.getElementById('user-time-range').innerText = `${timeStart} - ${timeEnd}`;
      UI.updateStatusDisplay('user-status', status);

      if (data.category === 'sepakbola') {
        document.getElementById('user-formationA').innerText = '4-1-2-3';
        document.getElementById('user-formationB').innerText = '4-4-2';
      } else {
        document.getElementById('user-formationA').innerText = 'Formasi Futsal';
        document.getElementById('user-formationB').innerText = 'Formasi Futsal';
      }

      const formData = (data.formation && data.formation.A.length > 0)
        ? data.formation
        : Pitch.getDefaultFormation(data.category);
      Pitch.renderUser(formData);
      App.switchPage('user');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
