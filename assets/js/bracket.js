window.Bracket = {
  getDefaultBracket() {
    return [
      { id: 'b1', title: 'Semifinal 1', teamA: 'Spanyol', scoreA: 2, teamB: 'Prancis', scoreB: 1, x: 50, y: 100, w: 200, h: 100 },
      { id: 'b2', title: 'Semifinal 2', teamA: 'Argentina', scoreA: 3, teamB: 'Inggris', scoreB: 0, x: 50, y: 300, w: 200, h: 100 },
      { id: 'b3', title: 'Final', teamA: 'Spanyol', scoreA: 1, teamB: 'Argentina', scoreB: 0, x: 400, y: 200, w: 220, h: 110 }
    ];
  },

  render() {
    const container = document.getElementById('custom-bracket-area');
    if (!container) return;
    container.innerHTML = '';

    const btn = document.getElementById('btn-add-bracket');
    const hint = document.getElementById('bracket-hint');
    if (btn) { btn.classList.toggle('hidden', !APP_STATE.isAdmin); btn.classList.toggle('flex', APP_STATE.isAdmin); }
    if (hint) hint.classList.toggle('hidden', !APP_STATE.isAdmin);

    APP_STATE.bracketData.forEach((node) => {
      const div = document.createElement('div');
      div.className = 'bracket-node';
      div.style.left = node.x + 'px';
      div.style.top = node.y + 'px';
      div.style.width = node.w + 'px';
      div.style.height = node.h + 'px';

      if (APP_STATE.isAdmin) {
        div.innerHTML = `
          <button onclick="Bracket.deleteNode('${node.id}')" class="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs flex items-center justify-center z-50 hover:scale-110 transition"><i class="fa-solid fa-xmark"></i></button>
          <input type="text" class="bracket-input-title" value="${node.title}" onchange="Bracket.updateData('${node.id}', 'title', this.value)" placeholder="Nama Babak">
          <div class="flex justify-between items-center mb-1">
            <input type="text" class="bracket-input-team" value="${node.teamA}" onchange="Bracket.updateData('${node.id}', 'teamA', this.value)" placeholder="Tim A">
            <input type="number" class="bracket-input-score" value="${node.scoreA}" onchange="Bracket.updateData('${node.id}', 'scoreA', this.value)" placeholder="0">
          </div>
          <div class="flex justify-between items-center">
            <input type="text" class="bracket-input-team" value="${node.teamB}" onchange="Bracket.updateData('${node.id}', 'teamB', this.value)" placeholder="Tim B">
            <input type="number" class="bracket-input-score" value="${node.scoreB}" onchange="Bracket.updateData('${node.id}', 'scoreB', this.value)" placeholder="0">
          </div>
        `;
        div.addEventListener('mousedown', (e) => Bracket.startDrag(e, div, node));
        div.addEventListener('touchstart', (e) => Bracket.startDrag(e, div, node), { passive: false });
        div.addEventListener('mouseup', () => {
          node.w = div.offsetWidth;
          node.h = div.offsetHeight;
          StorageService.save();
        });
      } else {
        div.innerHTML = `
          <div class="text-center text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-2 border-b border-gray-700 pb-1">${node.title}</div>
          <div class="flex justify-between items-center pb-1 mb-1 text-sm font-bold border-b border-gray-800">
            <span>${node.teamA}</span><span class="text-amber-500">${node.scoreA}</span>
          </div>
          <div class="flex justify-between items-center text-sm font-bold">
            <span>${node.teamB}</span><span class="text-amber-500">${node.scoreB}</span>
          </div>
        `;
      }
      container.appendChild(div);
    });
  },

  updateData(id, field, value) {
    const node = APP_STATE.bracketData.find(b => b.id === id);
    if (!node) return;
    node[field] = (field === 'scoreA' || field === 'scoreB') ? (parseInt(value) || 0) : value;
    StorageService.save();
  },

  startDrag(e, element, node) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
    e.preventDefault();

    const rect = element.getBoundingClientRect();
    const dragOffsetX = e.clientX - rect.left;
    const dragOffsetY = e.clientY - rect.top;
    const container = document.getElementById('custom-bracket-area');

    function onMove(moveEvent) {
      let clientX, clientY;
      if (moveEvent.type === 'mousemove') { clientX = moveEvent.clientX; clientY = moveEvent.clientY; }
      else { clientX = moveEvent.touches[0].clientX; clientY = moveEvent.touches[0].clientY; }
      const containerRect = container.getBoundingClientRect();
      let newX = clientX - containerRect.left - dragOffsetX;
      let newY = clientY - containerRect.top - dragOffsetY;
      newX = Math.max(0, Math.min(newX, containerRect.width - element.offsetWidth));
      newY = Math.max(0, Math.min(newY, containerRect.height - element.offsetHeight));
      element.style.left = newX + 'px';
      element.style.top = newY + 'px';
      node.x = newX;
      node.y = newY;
    }

    function onUp() {
      StorageService.save();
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

  addNode() {
    APP_STATE.bracketData.push({
      id: 'b_' + Date.now(),
      title: 'Babak Baru',
      teamA: 'Tim A', scoreA: 0,
      teamB: 'Tim B', scoreB: 0,
      x: 50, y: 50, w: 200, h: 100
    });
    StorageService.save();
    Bracket.render();
  },

  deleteNode(id) {
    if (!confirm('Hapus kotak bagan ini?')) return;
    APP_STATE.bracketData = APP_STATE.bracketData.filter(b => b.id !== id);
    StorageService.save();
    Bracket.render();
  }
};
