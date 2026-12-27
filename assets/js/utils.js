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

  // Kompres gambar agar localStorage tidak penuh (anti gagal simpan)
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
    // Hapus background gambar (flood-fill dari pinggir + crop + resize transparan)
  removeImageBackground(file, maxSize = 220) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            const scale = Math.min(1, 420 / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));

            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);

            const imgData = ctx.getImageData(0, 0, w, h);
            const data = imgData.data;

            // Ambil sampel warna sudut & tepi
            const sampleIdx = [
              0,
              (w - 1) * 4,
              ((h - 1) * w) * 4,
              ((h - 1) * w + (w - 1)) * 4,
              Math.floor(w / 2) * 4,
              ((h - 1) * w + Math.floor(w / 2)) * 4
            ];
            let sr = 0, sg = 0, sb = 0, sa = 0;
            sampleIdx.forEach(i => {
              sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; sa += data[i + 3];
            });
            const n = sampleIdx.length;
            const bgR = sr / n, bgG = sg / n, bgB = sb / n;

            const colorDist = (i, r, g, b) => {
              const dr = data[i] - r;
              const dg = data[i + 1] - g;
              const db = data[i + 2] - b;
              return Math.sqrt(dr * dr + dg * dg + db * db);
            };

            // Kalau sudut sudah transparan atau warna sudut tidak seragam (bukan background solid), lewati flood-fill
            let maxCornerDiff = 0;
            sampleIdx.forEach(i => {
              const d = colorDist(i, bgR, bgG, bgB);
              if (d > maxCornerDiff) maxCornerDiff = d;
            });

            const tol = 52;
            if (sa / n > 10 && maxCornerDiff < 65) {
              const visited = new Uint8Array(w * h);
              const queue = [];
              const pushPixel = (x, y) => {
                if (x < 0 || y < 0 || x >= w || y >= h) return;
                const p = y * w + x;
                if (visited[p]) return;
                const i = p * 4;
                if (data[i + 3] < 20 || colorDist(i, bgR, bgG, bgB) <= tol) {
                  visited[p] = 1;
                  queue.push(p);
                }
              };

              for (let x = 0; x < w; x++) { pushPixel(x, 0); pushPixel(x, h - 1); }
              for (let y = 0; y < h; y++) { pushPixel(0, y); pushPixel(w - 1, y); }

              let head = 0;
              while (head < queue.length) {
                const p = queue[head++];
                const x = p % w;
                const y = Math.floor(p / w);
                const i = p * 4;
                data[i + 3] = 0;
                pushPixel(x + 1, y);
                pushPixel(x - 1, y);
                pushPixel(x, y + 1);
                pushPixel(x, y - 1);
              }

              // Haluskan pinggiran sisa warna background
              for (let p = 0; p < w * h; p++) {
                const i = p * 4;
                if (data[i + 3] > 0 && colorDist(i, bgR, bgG, bgB) < tol * 1.15) {
                  const x = p % w;
                  const y = Math.floor(p / w);
                  let nearTransparent = false;
                  if (x > 0 && data[(p - 1) * 4 + 3] === 0) nearTransparent = true;
                  if (x < w - 1 && data[(p + 1) * 4 + 3] === 0) nearTransparent = true;
                  if (y > 0 && data[(p - w) * 4 + 3] === 0) nearTransparent = true;
                  if (y < h - 1 && data[(p + w) * 4 + 3] === 0) nearTransparent = true;
                  if (nearTransparent) data[i + 3] = 0;
                }
              }
            }

            ctx.putImageData(imgData, 0, 0);

            // Cari bounding box objek yang tersisa lalu crop
            let minX = w, minY = h, maxX = 0, maxY = 0;
            let found = false;
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 25) {
                  if (x < minX) minX = x;
                  if (y < minY) minY = y;
                  if (x > maxX) maxX = x;
                  if (y > maxY) maxY = y;
                  found = true;
                }
              }
            }

            if (!found) {
              return resolve(canvas.toDataURL('image/png'));
            }

            const pad = 4;
            const cropX = Math.max(0, minX - pad);
            const cropY = Math.max(0, minY - pad);
            const cropW = Math.min(w - cropX, (maxX - minX + 1) + pad * 2);
            const cropH = Math.min(h - cropY, (maxY - minY + 1) + pad * 2);

            const outScale = Math.min(1, maxSize / Math.max(cropW, cropH));
            const outW = Math.max(1, Math.round(cropW * outScale));
            const outH = Math.max(1, Math.round(cropH * outScale));

            const outCanvas = document.createElement('canvas');
            outCanvas.width = outW;
            outCanvas.height = outH;
            const outCtx = outCanvas.getContext('2d');
            outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

            resolve(outCanvas.toDataURL('image/png'));
          } catch (err) {
            console.warn('[removeImageBackground] fallback', err);
            resolve(e.target.result);
          }
        };
        img.onerror = () => resolve(e.target.result);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  },
};
