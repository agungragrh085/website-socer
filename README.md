# UNWAHAS Sports Live & Lineup

Web statis untuk live score, formasi interaktif, bagan turnamen, dan history pertandingan.

## Struktur
- `index.html` — halaman utama
- `assets/css/style.css` — styling
- `assets/js/*` — logika modular
- `assets/img/pitch-field.svg` — gambar lapangan vektor

## Deploy
1. Upload seluruh folder ke hosting statis (GitHub Pages, Netlify, Vercel, cPanel)
2. Pastikan struktur folder tetap sama
3. Buka `index.html`

## Login Admin
Password default: `admin123` (ubah di `assets/js/config.js`)

## Catatan
- Data disimpan di `localStorage` browser.
- Untuk backup, ekspor manual dari localStorage atau tambahkan fitur export/import JSON.