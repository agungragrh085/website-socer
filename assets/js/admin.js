window.Admin = {
  login(e) {
    e.preventDefault();
    const passInput = document.getElementById('adminPass');
    const pass = passInput ? passInput.value : '';

    if (pass === CONFIG.ADMIN_PASSWORD) {
      APP_STATE.isAdmin = true;
      document.body.classList.add('is-admin');
      sessionStorage.setItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION, 'true');

      const btnLogin = document.getElementById('btn-login');
      const indicator = document.getElementById('admin-indicator');
      if (btnLogin) btnLogin.classList.add('hide');
      if (indicator) {
        indicator.classList.remove('hidden');
        indicator.classList.add('flex');
      }

      UI.closeModal('loginModal');
      Matches.renderLanding();
      Bracket.render();
    } else {
      alert('Password Salah!');
    }
    if (passInput) passInput.value = '';
  },

  logout() {
    APP_STATE.isAdmin = false;
    document.body.classList.remove('is-admin');
    sessionStorage.removeItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);

    const btnLogin = document.getElementById('btn-login');
    const indicator = document.getElementById('admin-indicator');
    if (btnLogin) btnLogin.classList.remove('hide');
    if (indicator) {
      indicator.classList.add('hidden');
      indicator.classList.remove('flex');
    }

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
  },

  onCategoryChange(category) {
    APP_STATE.tempFormation = Pitch.getDefaultFormation(category);
    if (category === 'sepakbola') {
      APP_STATE.currentFormationTemplate = '4-3-3';
    }
    Pitch.renderAdmin(category);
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
      if (match.category !== newCategory && (!match.formation || match.formation.A.length === 0)) {
        match.formation = Pitch.getDefaultFormation(newCategory);
      }
      match.category = newCategory;

      match.teamA = document.getElementById('input-teamA').value;
      match.scoreA = parseInt(document.getElementById('input-scoreA').value) || 0;
      match.teamB = document.getElementById('input-teamB').value;
      match.scoreB = parseInt(document.getElementById('input-scoreB').value) || 0;
      match.formation = APP_STATE.tempFormation;

      const fileA = document.getElementById('input-logoA').files[0];
      const fileB = document.getElementById('input-logoB').files[0];
      const fileComp = document.getElementById('input-comp-logo').files[0];
      const fileTrophy = document.getElementById('input-trophy').files[0];

      if (fileA) match.logoA = await Utils.readFileAsDataURL(fileA);
      if (fileB) match.logoB = await Utils.readFileAsDataURL(fileB);
      if (fileComp) match.compLogo = await Utils.readFileAsDataURL(fileComp);
      if (fileTrophy) match.trophyImg = await Utils.readFileAsDataURL(fileTrophy);

      StorageService.save();
      alert('Data & Formasi Berhasil Disimpan!');
      setTimeout(() => App.switchPage('landing'), 100);
    } catch (err) {
      console.error('[Admin.save]', err);
      alert('Terjadi kesalahan saat menyimpan: ' + err.message);
    }
  }
};
