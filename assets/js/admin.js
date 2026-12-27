window.Admin = {
  login(e) {
    e.preventDefault();
    const passInput = document.getElementById('adminPass');
    const pass = passInput ? passInput.value : '';

    if (pass === CONFIG.ADMIN_PASSWORD) {
      APP_STATE.isAdmin = true;
      document.body.classList.add('is-admin');
      StorageService.saveSession();

      const btnLogin = document.getElementById('btn-login');
      const indicator = document.getElementById('admin-indicator');
      if (btnLogin) btnLogin.classList.add('hide');
      if (indicator) {
        indicator.classList.remove('hidden');
        indicator.classList.add('flex');
      }

      UI.closeModal('loginModal');
      Matches.renderLanding();
      if (window.Bracket) {
        Bracket.syncFromMatches();
        Bracket.render();
      }
      if (window.App && App.syncMobileDrawerUI) App.syncMobileDrawerUI();
      StorageService.save();
    } else {
      alert('Password Salah! (' + CONFIG.ADMIN_PASSWORD + ')');
    }
    if (passInput) passInput.value = '';
  },

  logout() {
    APP_STATE.isAdmin = false;
    document.body.classList.remove('is-admin');
    StorageService.saveSession();

    const btnLogin = document.getElementById('btn-login');
    const indicator = document.getElementById('admin-indicator');
    if (btnLogin) btnLogin.classList.remove('hide');
    if (indicator) {
      indicator.classList.add('hidden');
      indicator.classList.remove('flex');
    }

    if (window.App && App.syncMobileDrawerUI) App.syncMobileDrawerUI();
    App.switchPage('landing');
  },

  syncAdminUI() {
    const btnLogin = document.getElementById('btn-login');
    const indicator = document.getElementById('admin-indicator');

    if (APP_STATE.isAdmin) {
      document.body.classList.add('is-admin');
      if (btnLogin) btnLogin.classList.add('hide');
      if (indicator) {
        indicator.classList.remove('hidden');
        indicator.classList.add('flex');
      }
    } else {
      document.body.classList.remove('is-admin');
      if (btnLogin) btnLogin.classList.remove('hide');
      if (indicator) {
        indicator.classList.add('hidden');
        indicator.classList.remove('flex');
      }
    }

    if (window.App && App.syncMobileDrawerUI) App.syncMobileDrawerUI();
  },

  onCategoryChange(category) {
    APP_STATE.tempFormation = Pitch.getDefaultFormation(category);
    if (category === 'sepakbola') APP_STATE.currentFormationTemplate = '4-3-3';
    else APP_STATE.currentFormationTemplate = 'Futsal';
    Pitch.persistFormationToMatch();
    Pitch.renderAdmin(category);
    Admin.bindLiveFormAutoSave();
  },

  bindLiveFormAutoSave() {
    const id = APP_STATE.currentMatchId;
    if (!id || !APP_STATE.matchesData[id]) return;
    const match = APP_STATE.matchesData[id];

    const bind = (elId, key, isNum) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.oninput = () => {
        match[key] = isNum ? (parseInt(el.value) || 0) : el.value;
        StorageService.save();
        if (window.Bracket) Bracket.syncFromMatches();
      };
    };

    bind('input-competition', 'competition');
    bind('input-schedule-start', 'scheduleStart');
    bind('input-schedule-end', 'scheduleEnd');
    bind('input-teamA', 'teamA');
    bind('input-scoreA', 'scoreA', true);
    bind('input-teamB', 'teamB');
    bind('input-scoreB', 'scoreB', true);
  },

  async save(e) {
    e.preventDefault();
    try {
      const id = document.getElementById('active-match-id').value;
      const match = APP_STATE.matchesData[id];
      if (!match) return alert('Data pertandingan tidak ditemukan!');

      match.competition = document.getElementById('input-competition').value;
      match.scheduleStart = document.getElementById('input-schedule-start').value;
      match.scheduleEnd = document.getElementById('input-schedule-end').value;

      const newCategory = document.getElementById('input-category').value;
      match.category = newCategory;

      match.teamA = document.getElementById('input-teamA').value;
      match.scoreA = parseInt(document.getElementById('input-scoreA').value) || 0;
      match.teamB = document.getElementById('input-teamB').value;
      match.scoreB = parseInt(document.getElementById('input-scoreB').value) || 0;
      match.formation = JSON.parse(JSON.stringify(APP_STATE.tempFormation));

      const fileA = document.getElementById('input-logoA').files[0];
      const fileB = document.getElementById('input-logoB').files[0];
      const fileComp = document.getElementById('input-comp-logo').files[0];
      const fileTrophy = document.getElementById('input-trophy').files[0];

      if (fileA) match.logoA = await Utils.readFileAsDataURL(fileA);
      if (fileB) match.logoB = await Utils.readFileAsDataURL(fileB);
      if (fileComp) match.compLogo = await Utils.readFileAsDataURL(fileComp);
      if (fileTrophy && window.Bracket && Bracket.processTrophyFile) {
        match.trophyImg = await Bracket.processTrophyFile(fileTrophy);
      } else if (fileTrophy) {
        match.trophyImg = await Utils.readFileAsDataURL(fileTrophy);
      }

      StorageService.save();
      if (window.Bracket) {
        Bracket.syncFromMatches();
        Bracket.render();
      }

      alert('Data & Formasi Berhasil Disimpan!');
      setTimeout(() => App.switchPage('landing'), 100);
    } catch (err) {
      console.error('[Admin.save]', err);
      alert('Terjadi kesalahan saat menyimpan: ' + err.message);
    }
  }
};
