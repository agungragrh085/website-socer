window.App = {
  init() {
    StorageService.load();
    App.bindGlobalErrors();
    Admin.syncAdminUI();
    App.updateCategoryUI();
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

  logoutAdmin() {
    if (window.Admin && typeof Admin.logout === 'function') Admin.logout();
  },

  updateCategoryUI() {
    const cat = APP_STATE.currentCategory || 'live';

    // Tombol bulat di landing
    ['live', 'sepakbola', 'futsal'].forEach(c => {
      const el = document.getElementById(`cat-${c}`);
      if (!el) return;
      const isActive = c === cat;
      el.classList.toggle('opacity-60', !isActive);
      el.classList.toggle('opacity-100', isActive);
      const circle = el.querySelector('div');
      if (circle) {
        circle.classList.toggle('bg-amber-500', isActive);
        circle.classList.toggle('text-black', isActive);
        circle.classList.toggle('bg-gray-700', !isActive);
        circle.classList.toggle('text-white', !isActive);
      }
    });

    // Tab menu atas
    ['live', 'sepakbola', 'futsal'].forEach(c => {
      const nav = document.getElementById(`nav-${c}`);
      if (nav) nav.classList.toggle('active', c === cat);
    });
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
      App.updateCategoryUI();
      Matches.renderLanding();
    } else if (page === 'bracket') {
      const nav = document.getElementById('nav-bracket');
      if (nav) nav.classList.add('active');
      if (window.Bracket) {
        Bracket.connectingFrom = null;
        Bracket.render();
      }
    } else if (page === 'history') {
      const nav = document.getElementById('nav-history');
      if (nav) nav.classList.add('active');
      Matches.renderHistory();
    } else if (page === 'user' || page === 'admin') {
      // Tetap nyalakan tab kategori yang sedang dibuka (futsal/sepakbola/live)
      const cat = APP_STATE.currentCategory || 'live';
      const nav = document.getElementById(`nav-${cat}`);
      if (nav) nav.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  filterCategory(cat) {
    APP_STATE.currentCategory = cat;
    App.updateCategoryUI();
    App.switchPage('landing');
  },

  openMatch(matchId) {
    const data = APP_STATE.matchesData[matchId];
    if (!data) return alert('Data pertandingan tidak ditemukan!');
    APP_STATE.currentMatchId = matchId;

    // Sinkronkan kategori aktif mengikuti match yang dibuka
    APP_STATE.currentCategory = data.category || 'sepakbola';
    App.updateCategoryUI();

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

      const category = data.category || 'sepakbola';
      const defaultForm = Pitch.getDefaultFormation(category);
      if (!data.formation || !data.formation.A || data.formation.A.length === 0) {
        APP_STATE.tempFormation = defaultForm;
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
        document.getElementById('user-formationA').innerText = 'Futsal (5 Pemain)';
        document.getElementById('user-formationB').innerText = 'Futsal (5 Pemain)';
      }

      const formData = (data.formation && data.formation.A.length > 0)
        ? data.formation
        : Pitch.getDefaultFormation(data.category || 'sepakbola');
      Pitch.renderUser(formData);
      App.switchPage('user');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
