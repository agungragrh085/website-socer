window.App = {
  init() {
    StorageService.load();
    App.injectDynamicStyles();
    App.bindGlobalErrors();
    Admin.syncAdminUI();
    App.updateCategoryUI();

    const ui = APP_STATE.uiState || {};
    if (ui.category) APP_STATE.currentCategory = ui.category;
    if (ui.currentMatchId) APP_STATE.currentMatchId = ui.currentMatchId;

    if (window.Bracket) Bracket.syncFromMatches();

    App.ensureMobileDrawer();
    App.syncMobileDrawerUI();

    const page = ui.page || 'landing';
    if ((page === 'admin' || page === 'user') && APP_STATE.currentMatchId && APP_STATE.matchesData[APP_STATE.currentMatchId]) {
      if (page === 'admin' && !APP_STATE.isAdmin) {
        App.switchPage('landing');
      } else {
        App.openMatch(APP_STATE.currentMatchId, true);
      }
    } else {
      App.switchPage(page);
    }

    setInterval(() => {
      if (!document.getElementById('page-landing').classList.contains('hide')) {
        Matches.renderLanding();
      } else if (!document.getElementById('page-history').classList.contains('hide')) {
        Matches.renderHistory();
      }
    }, 60000);
  },

  injectDynamicStyles() {
    if (document.getElementById('uwh-dynamic-style')) return;
    const style = document.createElement('style');
    style.id = 'uwh-dynamic-style';
    style.textContent = `
      .trophy-final-box.admin-trophy {
        pointer-events: auto;
        cursor: pointer;
        transition: transform 0.2s ease, border-color 0.2s ease;
      }
      .trophy-final-box.admin-trophy:hover {
        transform: translateY(-3px) scale(1.03);
        border-color: #38bdf8;
      }
      .trophy-edit-badge {
        position: absolute;
        bottom: -10px;
        background: #0284c7;
        color: #fff;
        font-size: 9px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        white-space: nowrap;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      }
      .trophy-reset-btn {
        position: absolute;
        top: -8px;
        right: -8px;
        background: #ef4444;
        color: #fff;
        border: 1px solid #fff;
        border-radius: 999px;
        font-size: 8px;
        font-weight: 700;
        padding: 2px 6px;
        cursor: pointer;
      }
      .history-table-wrap {
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
      .mobile-drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.65);
        backdrop-filter: blur(3px);
        z-index: 95;
        display: none;
      }
      .mobile-drawer-backdrop.active {
        display: block;
      }
      .mobile-drawer {
        position: fixed;
        top: 12px;
        right: 12px;
        bottom: 12px;
        width: min(82vw, 300px);
        background: #0b141a;
        border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 18px;
        z-index: 96;
        display: none;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
        transform: translateX(110%);
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .mobile-drawer.open {
        display: flex;
        transform: translateX(0);
      }
      .mobile-drawer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      }
      .mobile-drawer-body {
        flex: 1;
        overflow-y: auto;
        padding: 12px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .mobile-drawer-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        border-radius: 10px;
        color: #cbd5e1;
        font-size: 13px;
        font-weight: 600;
        text-decoration: none;
        transition: background 0.2s, color 0.2s, border-color 0.2s;
        border: 1px solid transparent;
      }
      .mobile-drawer-item:hover {
        background: rgba(251, 191, 36, 0.08);
        color: #fbbf24;
      }
      .mobile-drawer-item.active {
        background: rgba(245, 158, 11, 0.16);
        color: #fbbf24;
        font-weight: 800;
        border: 1px solid rgba(251, 191, 36, 0.35);
      }
      .mobile-drawer-item.active i {
        color: #fbbf24;
      }
      .mobile-drawer-divider {
        height: 1px;
        background: rgba(148, 163, 184, 0.16);
        margin: 10px 6px;
      }
      .mobile-drawer-profile {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
      }
      .mobile-drawer-avatar {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: #1e293b;
        border: 1px solid rgba(148, 163, 184, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #94a3b8;
        font-size: 16px;
      }
      .mobile-drawer-action {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        border: none;
        background: transparent;
        width: 100%;
        text-align: left;
      }
      .mobile-drawer-action.login { color: #fbbf24; }
      .mobile-drawer-action.login:hover { background: rgba(251, 191, 36, 0.12); }
      .mobile-drawer-action.logout { color: #f87171; }
      .mobile-drawer-action.logout:hover { background: rgba(239, 68, 68, 0.12); }
    `;
    document.head.appendChild(style);
  },

  ensureMobileDrawer() {
    const oldMenu = document.getElementById('mobile-menu');
    if (oldMenu) oldMenu.style.display = 'none';

    if (!document.getElementById('mobile-drawer')) {
      const backdrop = document.createElement('div');
      backdrop.id = 'mobile-backdrop';
      backdrop.className = 'mobile-drawer-backdrop';
      backdrop.onclick = () => App.toggleMobileMenu(false);
      document.body.appendChild(backdrop);

      const drawer = document.createElement('aside');
      drawer.id = 'mobile-drawer';
      drawer.className = 'mobile-drawer';
      drawer.innerHTML = `
        <div class="mobile-drawer-header">
          <div class="flex items-center gap-2">
            <div class="bg-amber-500 text-black font-black px-2 py-1 rounded text-xs">UWH</div>
            <span class="text-sm font-bold text-white tracking-wide">UNWAHAS</span>
          </div>
          <button onclick="App.toggleMobileMenu(false)" class="w-8 h-8 rounded-lg bg-white/5 text-gray-300 flex items-center justify-center">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="mobile-drawer-body">
          <a href="#" id="mnav-live" class="mobile-drawer-item active" onclick="App.filterCategory('live'); App.toggleMobileMenu(false)">
            <i class="fa-solid fa-house w-4 text-center"></i> Live
          </a>
          <a href="#" id="mnav-sepakbola" class="mobile-drawer-item" onclick="App.filterCategory('sepakbola'); App.toggleMobileMenu(false)">
            <i class="fa-solid fa-futbol w-4 text-center"></i> Sepakbola
          </a>
          <a href="#" id="mnav-futsal" class="mobile-drawer-item" onclick="App.filterCategory('futsal'); App.toggleMobileMenu(false)">
            <i class="fa-solid fa-circle-notch w-4 text-center"></i> Futsal
          </a>
          <a href="#" id="mnav-bracket" class="mobile-drawer-item" onclick="App.switchPage('bracket'); App.toggleMobileMenu(false)">
            <i class="fa-solid fa-sitemap w-4 text-center"></i> Bagan
          </a>
          <a href="#" id="mnav-history" class="mobile-drawer-item" onclick="App.switchPage('history'); App.toggleMobileMenu(false)">
            <i class="fa-solid fa-clock-rotate-left w-4 text-center"></i> History
          </a>

          <div class="mobile-drawer-divider"></div>

          <div class="mobile-drawer-profile">
            <div class="mobile-drawer-avatar"><i class="fa-solid fa-user"></i></div>
            <div>
              <div id="m-profile-name" class="text-sm font-bold text-white">Guest</div>
              <div id="m-profile-sub" class="text-[11px] text-gray-400">Belum login</div>
            </div>
          </div>

          <div class="mobile-drawer-divider"></div>

          <button id="m-btn-login" onclick="App.toggleMobileMenu(false); UI.openModal('loginModal')" class="mobile-drawer-action login">
            <i class="fa-solid fa-right-to-bracket w-4 text-center"></i> Login Admin
          </button>
          <button id="m-btn-logout" onclick="App.toggleMobileMenu(false); Admin.logout()" class="mobile-drawer-action logout" style="display:none">
            <i class="fa-solid fa-right-from-bracket w-4 text-center"></i> Keluar Admin
          </button>
        </div>
      `;
      document.body.appendChild(drawer);
    }

    const btnHam = document.getElementById('btn-hamburger');
    if (btnHam) {
      btnHam.onclick = () => App.toggleMobileMenu(true);
    }
  },

  toggleMobileMenu(open) {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-backdrop');
    if (!drawer || !backdrop) return;
    if (open) {
      drawer.classList.add('open');
      backdrop.classList.add('active');
      App.syncMobileDrawerUI();
    } else {
      drawer.classList.remove('open');
      backdrop.classList.remove('active');
    }
  },

  syncMobileDrawerUI() {
    const cat = APP_STATE.currentCategory || 'live';
    const page = APP_STATE.activePage || 'landing';

    const map = {
      live: 'mnav-live',
      sepakbola: 'mnav-sepakbola',
      futsal: 'mnav-futsal',
      bracket: 'mnav-bracket',
      history: 'mnav-history'
    };

    Object.values(map).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('active');
    });

    let activeId = map[cat] || 'mnav-live';
    if (page === 'bracket') activeId = 'mnav-bracket';
    if (page === 'history') activeId = 'mnav-history';

    const activeEl = document.getElementById(activeId);
    if (activeEl) activeEl.classList.add('active');

    const nameEl = document.getElementById('m-profile-name');
    const subEl = document.getElementById('m-profile-sub');
    const btnLogin = document.getElementById('m-btn-login');
    const btnLogout = document.getElementById('m-btn-logout');

    if (APP_STATE.isAdmin) {
      if (nameEl) nameEl.innerText = 'Admin UNWAHAS';
      if (subEl) subEl.innerText = 'Mode Admin aktif';
      if (btnLogin) btnLogin.style.display = 'none';
      if (btnLogout) btnLogout.style.display = 'flex';
    } else {
      if (nameEl) nameEl.innerText = 'Guest';
      if (subEl) subEl.innerText = 'Belum login';
      if (btnLogin) btnLogin.style.display = 'flex';
      if (btnLogout) btnLogout.style.display = 'none';
    }
  },

  bindGlobalErrors() {
    window.addEventListener('error', (ev) => console.error('[Global Error]', ev.error || ev.message));
    window.addEventListener('unhandledrejection', (ev) => console.error('[Unhandled Promise]', ev.reason));
  },

  logoutAdmin() {
    if (window.Admin && typeof Admin.logout === 'function') Admin.logout();
  },

  updateCategoryUI() {
    const cat = APP_STATE.currentCategory || 'live';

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

    ['live', 'sepakbola', 'futsal'].forEach(c => {
      const nav = document.getElementById(`nav-${c}`);
      if (nav) nav.classList.toggle('active', c === cat);
    });

    App.syncMobileDrawerUI();
  },

  switchPage(page) {
    APP_STATE.activePage = page;
    App.toggleMobileMenu(false);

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
        Bracket.syncFromMatches();
        Bracket.render();
      }
    } else if (page === 'history') {
      const nav = document.getElementById('nav-history');
      if (nav) nav.classList.add('active');
      Matches.renderHistory();
    } else if (page === 'user' || page === 'admin') {
      const cat = APP_STATE.currentCategory || 'live';
      const nav = document.getElementById(`nav-${cat}`);
      if (nav) nav.classList.add('active');
    }

    App.syncMobileDrawerUI();
    StorageService.save();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  filterCategory(cat) {
    APP_STATE.currentCategory = cat;
    App.updateCategoryUI();
    App.switchPage('landing');
  },

  openMatch(matchId, isRestore = false) {
    const data = APP_STATE.matchesData[matchId];
    if (!data) {
      if (!isRestore) alert('Data pertandingan tidak ditemukan!');
      return App.switchPage('landing');
    }
    APP_STATE.currentMatchId = matchId;
    APP_STATE.currentCategory = data.category || 'sepakbola';
    App.updateCategoryUI();

    const status = Utils.getAutoStatus(data);
    const info = Utils.getScheduleInfo(data);
    const matchDate = `${info.dateStr} • ${info.timeRange}`;
    const trophySrc = data.trophyImg || (window.Bracket ? Bracket.getTrophySrc() : CONFIG.DEFAULT_TROPHY);
    const category = data.category || 'sepakbola';

    if (APP_STATE.isAdmin) {
      document.getElementById('active-match-id').value = matchId;
      document.getElementById('input-competition').value = data.competition;
      document.getElementById('input-schedule-start').value = data.scheduleStart || '';
      document.getElementById('input-schedule-end').value = data.scheduleEnd || '';
      document.getElementById('input-category').value = category;
      document.getElementById('input-teamA').value = data.teamA;
      document.getElementById('input-scoreA').value = data.scoreA;
      document.getElementById('input-teamB').value = data.teamB;
      document.getElementById('input-scoreB').value = data.scoreB;

      ['input-logoA', 'input-logoB', 'input-comp-logo', 'input-trophy'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });

      if (!data.formation || !data.formation.A || data.formation.A.length === 0) {
        APP_STATE.tempFormation = Pitch.getDefaultFormation(category);
      } else {
        APP_STATE.tempFormation = JSON.parse(JSON.stringify(data.formation));
      }

      const defTpl = Pitch.getDefaultTemplateKey(category);
      APP_STATE.currentFormationTemplateA = (data.formation && data.formation.templateNameA) || (data.formation && data.formation.templateName) || defTpl;
      APP_STATE.currentFormationTemplateB = (data.formation && data.formation.templateNameB) || (data.formation && data.formation.templateName) || defTpl;

      document.getElementById('admin-teamA-label').innerText = data.teamA;
      document.getElementById('admin-teamB-label').innerText = data.teamB;
      Pitch.renderAdmin(category);
      Admin.bindLiveFormAutoSave();
      App.switchPage('admin');
    } else {
      const compLogoEl = document.getElementById('user-comp-logo');
      if (compLogoEl) {
        if (data.compLogo && data.compLogo.trim() !== '') {
          compLogoEl.src = data.compLogo;
          compLogoEl.style.display = 'block';
        } else {
          compLogoEl.removeAttribute('src');
          compLogoEl.style.display = 'none';
        }
      }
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
      document.getElementById('user-time-range').innerText = matchDate;
      UI.updateStatusDisplay('user-status', status);

      const defTpl = Pitch.getDefaultTemplateKey(category);
      const tplA = (data.formation && (data.formation.templateNameA || data.formation.templateName)) || defTpl;
      const tplB = (data.formation && (data.formation.templateNameB || data.formation.templateName)) || defTpl;

      document.getElementById('user-formationA').innerText = category === 'futsal' ? `Futsal ${tplA}` : tplA;
      document.getElementById('user-formationB').innerText = category === 'futsal' ? `Futsal ${tplB}` : tplB;

      const formData = (data.formation && data.formation.A.length > 0) ? data.formation : Pitch.getDefaultFormation(category);
      Pitch.renderUser(formData, category);
      App.switchPage('user');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
