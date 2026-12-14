window.UI = {
  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  },

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  },

  updateStatusDisplay(elementId, status) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (status === 'live') {
      el.innerHTML = `<span class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> LIVE`;
      el.className = 'text-red-400 font-bold text-[10px] sm:text-sm mt-1 flex items-center justify-center gap-2';
    } else if (status === 'finished') {
      el.innerHTML = `<i class="fa-solid fa-check-circle text-emerald-500"></i> SELESAI`;
      el.className = 'text-emerald-400 font-bold text-[10px] sm:text-sm mt-1 flex items-center justify-center gap-2';
    } else {
      el.innerHTML = `<i class="fa-solid fa-clock"></i> AKAN DATANG`;
      el.className = 'text-gray-400 font-bold text-[10px] sm:text-sm mt-1 flex items-center justify-center gap-2';
    }
  }
};