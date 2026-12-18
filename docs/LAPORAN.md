# Bahan Laporan: Roket ke Pluto

> Kerangka ini mengikuti daftar isi laporan di brief. Isi bagian yang bertanda **[ISI]** sendiri (judul, anggota tim, screenshot, kesimpulan).

## 1. Halaman judul & anggota tim
**[ISI]** Judul, nama, NIM, mata kuliah, dosen.

## 2. Deskripsi aplikasi
Aplikasi web game roket. Pemain (astronaut) merakit roket dengan mengatur massa kosong, massa bahan bakar, gaya dorong, dan Isp. Aplikasi menghitung Δv, TWR, dan peluang sukses. Hanya roket yang layak terbang yang bisa diluncurkan. Game membawa roket dari Bumi sampai Pluto dengan rintangan yang makin sulit. Hasil misi disimpan, dinilai, dan dianalisis.

## 3. Penjelasan algoritma matematis (CPMK-1)
| Algoritma | Rumus | Fungsi di kode |
|---|---|---|
| Persamaan roket Tsiolkovsky | Δv = Isp · g · ln(m₀ / m_kosong), g = 9,81 | `RocketDesign.deltaV()` |
| Thrust-to-Weight Ratio | TWR = (gaya dorong × 1000) / (m₀ · g) | `RocketDesign.twr()` |
| Peluang sukses | P = sigmoid(16 · (Δv/12000 − 1)) × clamp((TWR − 1)/0,8, 0, 1) | `RocketDesign.successChance()` |
| Syarat layak terbang | TWR ≥ minTwr **dan** Δv ≥ 12.000 m/s | `RocketDesign.isFlightReady()` |
| Normalisasi min-max | x' = (x − min)/(max − min) | `MissionAnalytics.normalize()` |
| Skor berbobot | Skor = 100 · (0,5·progres + 0,3·HP + 0,2·BBM), semuanya dinormalisasi | `MissionAnalytics.score()` |
| Moving average | rata-rata k skor terakhir (k = 3) | `MissionAnalytics.movingAverage()` |
| Growth rate | (skor_t − skor_t−1)/skor_t−1 × 100% | `MissionAnalytics.growthRate()` |

**Contoh hitungan** (Standar: kosong 5.000 kg, BBM 90.000 kg, dorong 1.800 kN, Isp 420 s):
- m₀ = 95.000 kg; Δv = 420 × 9,81 × ln(95.000/5.000) = 12.131 m/s (cadangan +1,1%)
- TWR = 1.800.000 / (95.000 × 9,81) = 1,93
- P = sigmoid(16 × 0,0110) × 1 ≈ 54%

## 4. Penerapan Sequelize dan Promise (CPMK-2)
- **Sequelize**: model `Astronaut`, `Rocket`, `Mission` di `src/models/index.js`; relasi `hasMany`/`belongsTo`; CRUD lengkap pada `Rocket` di `src/routes/web.js` (create, read, update, delete).
- **Async/await** (lebih dari 2 proses):
  1. Query database (`findOrCreate`, `findAll`, `create`, `update`, `destroy`).
  2. Baca/tulis file log `fs.promises` (`src/services/missionLog.js`).
  3. `Promise.all` untuk menjalankan query DB dan tulis log secara paralel (`POST /api/missions`) dan untuk memuat halaman hangar/riwayat.
  4. `fetch` di browser untuk pratinjau perhitungan dan pengiriman hasil misi.
- **Penggunaan alat AI**: **[ISI]** jelaskan prompt yang dipakai, bagian kode yang dibantu AI, dan bagaimana kamu memverifikasi serta memahami hasilnya.

## 5. Diagram class OOP
```mermaid
classDiagram
  class RocketDesign {
    +dryMass
    +fuelMass
    +thrust
    +isp
    +label
    +minTwr
    +hullFactor
    +agilityFactor
    +totalMass()
    +deltaV()
    +twr()
    +hullHp()
    +successChance()
    +isFlightReady()
    +advice()
    +analyze()
  }
  RocketDesign <|-- StandardRocket
  RocketDesign <|-- ScoutRocket
  RocketDesign <|-- HeavyRocket
  class ScoutRocket { +hullFactor = 0.85 +agilityFactor = 1.25 }
  class HeavyRocket { +minTwr = 1.35 +hullFactor = 1.3 +agilityFactor = 0.8 }
  class MissionAnalytics {
    +window
    +weights
    +normalize()
    +score()
    +movingAverage()
    +growthRate()
    +averageGrowth()
  }
```

## 6. ERD database Sequelize
```mermaid
erDiagram
  ASTRONAUT ||--o{ ROCKET : memiliki
  ROCKET ||--o{ MISSION : menjalani
  ASTRONAUT { int id PK
    string name }
  ROCKET { int id PK
    int astronautId FK
    string name
    string type
    float dryMass
    float fuelMass
    float thrust
    float isp
    string colorBody
    string colorWing
    string colorNose }
  MISSION { int id PK
    int rocketId FK
    int reachedIndex
    string reachedPlanet
    boolean success
    float hpLeft
    float fuelLeft
    float score
    float duration }
```

## 7. Screenshot tampilan EJS
**[ISI]** Home, Hangar, Form rakit roket, Hasil, Game, Riwayat.

## 8. Kesimpulan
**[ISI]**

## Checklist pengumpulan
- [ ] Upload ke GitHub (jangan sertakan `node_modules`; `.gitignore` sudah disiapkan)
- [ ] README berisi cara instalasi (sudah ada)
- [ ] Laporan (PDF/Word) berisi 8 bagian di atas
- [ ] Video presentasi 5–10 menit: alur aplikasi + demo fitur + penjelasan CPL/CPMK
- [ ] Cek tenggat terbaru di LEaDS
