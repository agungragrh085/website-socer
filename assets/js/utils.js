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

  getScheduleInfo(match) {
    const status = Utils.getAutoStatus(match);
    const dateStr = Utils.formatShortDate(match ? match.scheduleStart : null);
    const timeStart = Utils.formatTime(match ? match.scheduleStart : null);
    const timeEnd = Utils.formatTime(match ? match.scheduleEnd : null);
    const timeRange = `${timeStart} - ${timeEnd}`;

    let label = 'AKAN DATANG';
    if (status === 'live') label = 'LIVE HARI INI';
    else if (status === 'finished') label = 'SELESAI';

    return { status, dateStr, timeStart, timeEnd, timeRange, label };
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

  formatShortDate(dateStr) {
    const d = dateStr ? new Date(dateStr) : new Date();
    if (isNaN(d)) return '';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = String(d.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  },

  formatISO(date) {
    const pad = (n) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  },

  readFileAsDataURL(file, maxSize = 160) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        if (!dataUrl) return resolve(null);
        const img = new Image();
        img.onload = () => {
          try {
            let w = img.width;
            let h = img.height;
            if (w > maxSize || h > maxSize) {
              const scale = Math.min(maxSize / w, maxSize / h);
              w = Math.round(w * scale);
              h = Math.round(h * scale);
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          } catch {
            resolve(dataUrl);
          }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  },

  safeJsonParse(str, fallback) {
    try {
      const res = JSON.parse(str);
      return res == null ? fallback : res;
    } catch {
      return fallback;
    }
  }
};
