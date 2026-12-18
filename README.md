# 🚀 Roket ke Pluto

Game web: astronaut merakit roket (massa, bahan bakar, gaya dorong, Isp), aplikasi menghitung kelayakan terbang secara matematis, lalu roket terbang dari Bumi melewati Bulan, Mars, Jupiter, Saturnus, Uranus, Neptunus hingga **Pluto** sambil menghindari asteroid, hujan meteor, dan asteroid raksasa.

Proyek Besar Logika Pemrograman (pengganti UAS). Stack: **Node.js, Express, EJS (+layout), Sequelize (SQLite)**.

## Cara menjalankan
Butuh Node.js 18 atau lebih baru.

```bash
npm install
npm start          # buka http://localhost:3000
# opsional: PORT=4000 npm start
```
Database `data/roket.sqlite` dan log `data/mission-log.jsonl` dibuat otomatis saat pertama jalan.

## Alur penggunaan
1. **Home**: Taya (robot) menanyakan nama astronaut.
2. **Hangar**: daftar roket milik astronaut.
3. **Form rakit roket**: slider, tipe roket, warna. Hasil hitungan tampil langsung (fetch ke `/api/preview`).
4. **Hasil**: Δv, TWR, peluang sukses, saran Taya. Tombol *Luncurkan* **hanya aktif jika layak terbang**.
5. **Game**: terbang ke Pluto; hasil misi disimpan ke database dan file log.
6. **Riwayat**: skor misi, moving average, growth rate.

## Struktur folder
```
server.js                        entry point Express
src/classes/RocketDesign.js      OOP: RocketDesign + StandardRocket / ScoutRocket / HeavyRocket
src/classes/MissionAnalytics.js  OOP: skor berbobot, normalisasi, moving average, growth
src/models/index.js              Sequelize: Astronaut 1-N Rocket 1-N Mission
src/routes/web.js                halaman EJS + CRUD roket
src/routes/api.js                /api/preview, /api/missions (async/await)
src/services/missionLog.js       baca/tulis file log (fs.promises)
views/                           EJS: layout.ejs + halaman + partials
public/js/                       game.js, rocket-art.js, rocket-form.js
docs/LAPORAN.md                  bahan laporan: algoritma, diagram class, ERD, checklist
```

## Pemenuhan kriteria tugas
| Kriteria | Di mana |
|---|---|
| OOP, ≥2 class, inheritance/polymorphism | `RocketDesign` (induk) dan 3 subclass yang meng-override `minTwr`, `hullFactor`, `agilityFactor`, `advice()`; `MissionAnalytics` |
| Algoritma matematis (CPMK-1) | Persamaan roket Tsiolkovsky, TWR, peluang sukses (sigmoid), normalisasi min-max, skor berbobot, moving average, growth rate |
| Promise / async-await ≥2 proses | Query Sequelize (`findOrCreate`, `findAll`, `Promise.all`), tulis/baca file log `fs.promises`, `fetch` di browser |
| EJS ≥3 halaman + layout | `home`, `rocket-form`, `rocket-result`, plus `hangar`, `history`, `game`; semua memakai `layout.ejs` (express-ejs-layouts) |
| Sequelize ≥2 tabel relasi, CRUD lengkap | 3 tabel one-to-many; CRUD penuh pada model `Rocket` |
