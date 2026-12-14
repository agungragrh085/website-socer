window.Utils = {
  getAutoStatus(match) {
    if (!match || !match.scheduleStart || !match.scheduleEnd) return 'upcoming';
    const now = new Date();
    const start = new Date(match.scheduleStart);
    const end = new Date(match.scheduleEnd);
    if (isNaN(start) || isNaN(end)) return 'upcoming';
    if (now >= start && now <= end) return 'live';
    if (now > end) return 'finished';
    return 'upcoming';
  },

  formatTime(dateStr) {
    if (!dateStr) return '--:--';
    const d = new Date(dateStr);
    if (isNaN(d)) return '--:--';
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  },

  formatISO(date) {
    const pad = (n) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  },

  readFileAsDataURL(file) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  },

  safeJsonParse(str, fallback) {
    try { return JSON.parse(str); } catch { return fallback; }
  }
};