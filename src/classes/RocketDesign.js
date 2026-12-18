'use strict';
/**
 * OOP + algoritma matematis (CPMK-1)
 * RocketDesign = class dasar. StandardRocket, ScoutRocket, HeavyRocket = subclass
 * yang meng-override getter/method (inheritance + polymorphism).
 */
const G = 9.81;            // percepatan gravitasi (m/s²)
const REQUIRED_DV = 12000; // Δv yang dibutuhkan sampai Pluto (angka game)

const RANGES = {
  dryMass:  { min: 1000, max: 30000,  step: 100,  unit: 'kg',    label: 'Massa kosong' },
  fuelMass: { min: 0,    max: 300000, step: 1000, unit: 'kg',    label: 'Massa bahan bakar' },
  thrust:   { min: 200,  max: 8000,   step: 50,   unit: 'kN',    label: 'Gaya dorong' },
  isp:      { min: 200,  max: 460,    step: 5,    unit: 'detik', label: 'Isp' },
};

const fmt = (n, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d });

class RocketDesign {
  constructor({ dryMass, fuelMass, thrust, isp }) {
    this.dryMass = Number(dryMass);
    this.fuelMass = Number(fuelMass);
    this.thrust = Number(thrust);
    this.isp = Number(isp);
  }

  // --- properti yang bisa di-override subclass (polymorphism) ---
  get label() { return 'Dasar'; }
  get description() { return 'Roket dasar.'; }
  get minTwr() { return 1.2; }
  get hullFactor() { return 1; }
  get agilityFactor() { return 1; }

  validate() {
    const errors = [];
    for (const [key, r] of Object.entries(RANGES)) {
      const v = this[key];
      if (!Number.isFinite(v) || v < r.min || v > r.max) {
        errors.push(`${r.label} harus antara ${fmt(r.min)} dan ${fmt(r.max)} ${r.unit}.`);
      }
    }
    return errors;
  }

  totalMass() { return this.dryMass + this.fuelMass; }

  /** Persamaan roket Tsiolkovsky: Δv = Isp · g · ln(m0 / mf) */
  deltaV() { return this.isp * G * Math.log(this.totalMass() / this.dryMass); }

  /** Thrust-to-Weight Ratio = gaya dorong / berat total */
  twr() { return (this.thrust * 1000) / (this.totalMass() * G); }

  /** Cadangan Δv relatif terhadap kebutuhan (0.1 = 10% lebih) */
  deltaVMargin() { return this.deltaV() / REQUIRED_DV - 1; }

  /** HP awal: makin ringan rangka, makin rapuh. Dikali faktor tipe roket. */
  hullHp() { return Math.round(Math.min(100, 50 + this.dryMass / 100) * this.hullFactor); }

  /** Peluang sukses (%) = sigmoid(margin Δv) × faktor TWR (0..1) */
  successChance() {
    const sigmoid = 1 / (1 + Math.exp(-this.deltaVMargin() * 16));
    const thrustFactor = Math.max(0, Math.min(1, (this.twr() - 1) / 0.8));
    return Math.round(100 * sigmoid * thrustFactor);
  }

  isFlightReady() {
    return this.validate().length === 0 && this.twr() >= this.minTwr && this.deltaV() >= REQUIRED_DV;
  }

  /** Saran dari bot Taya: kumpulan { level: bad|warn|ok, text } */
  advice() {
    const list = [];
    const twr = this.twr(), margin = this.deltaVMargin();
    if (twr < this.minTwr) list.push({ level: 'bad', text: `Terlalu berat untuk mesinnya: TWR ${fmt(twr, 2)} (minimal ${this.minTwr}). Roket tidak bisa lepas landas. Naikkan gaya dorong atau kurangi massa.` });
    else if (twr < 1.6) list.push({ level: 'warn', text: 'Layak, tapi sebaiknya gaya dorong ditingkatkan. TWR rendah membuat roket lambat menghindar.' });
    else if (twr > 3.5) list.push({ level: 'warn', text: `Dorongan berlebihan (TWR ${fmt(twr, 1)}). Mesin sebesar ini boros dan membebani rangka.` });
    else list.push({ level: 'ok', text: `TWR ${fmt(twr, 2)}: dorongan pas dan roket lincah.` });

    if (margin < 0) list.push({ level: 'bad', text: `Δv kurang ${fmt(REQUIRED_DV - this.deltaV())} m/s untuk sampai Pluto. Tambah bahan bakar, naikkan Isp, atau kurangi massa kosong.` });
    else if (margin < 0.1) list.push({ level: 'warn', text: 'Bahan bakar cukup tapi tipis. Tambah sedikit supaya aman.' });
    else if (margin > 0.5) list.push({ level: 'warn', text: 'Bahan bakar jauh melebihi kebutuhan. Roket jadi terlalu berat dan boros.' });
    else list.push({ level: 'ok', text: 'Cadangan bahan bakar aman sampai Pluto.' });

    if (this.dryMass < 2500) list.push({ level: 'warn', text: `Massa kosong terlalu ringan. Rangka setipis ini rapuh, HP awal hanya ${this.hullHp()}.` });
    else if (this.dryMass > 20000) list.push({ level: 'warn', text: 'Massa kosong terlalu berat. Rangka kuat, tapi menghabiskan banyak bahan bakar.' });
    return list;
  }

  analyze() {
    return {
      label: this.label, description: this.description,
      totalMass: this.totalMass(), twr: this.twr(), deltaV: this.deltaV(),
      requiredDv: REQUIRED_DV, reserve: this.deltaV() - REQUIRED_DV,
      hp: this.hullHp(), chance: this.successChance(), minTwr: this.minTwr,
      agility: this.agilityFactor, ready: this.isFlightReady(),
      advice: this.advice(), errors: this.validate(),
    };
  }
}

class StandardRocket extends RocketDesign {
  get label() { return 'Standar'; }
  get description() { return 'Seimbang: kekuatan rangka dan kelincahan normal.'; }
}

class ScoutRocket extends RocketDesign {
  get label() { return 'Scout'; }
  get description() { return 'Ringan dan lincah (+25% gerak), tapi rangka lebih rapuh (HP ×0,85).'; }
  get hullFactor() { return 0.85; }
  get agilityFactor() { return 1.25; }
  advice() {
    const list = super.advice();
    if (this.dryMass > 12000) list.push({ level: 'warn', text: 'Scout dirancang ringan. Massa kosong sebesar ini menghilangkan keunggulan kelincahannya.' });
    return list;
  }
}

class HeavyRocket extends RocketDesign {
  get label() { return 'Heavy'; }
  get description() { return 'Rangka tebal (HP ×1,3) tapi lamban (gerak ×0,8) dan butuh TWR minimal 1,35.'; }
  get minTwr() { return 1.35; }
  get hullFactor() { return 1.3; }
  get agilityFactor() { return 0.8; }
  advice() {
    const list = super.advice();
    if (this.dryMass < 5000) list.push({ level: 'warn', text: 'Heavy biasanya bermassa kosong besar. Dengan massa sekecil ini, lebih baik pakai tipe Standar.' });
    return list;
  }
}

const TYPES = { standard: StandardRocket, scout: ScoutRocket, heavy: HeavyRocket };

/** Factory: pilih subclass sesuai tipe */
function createRocket(type, params) {
  const Cls = TYPES[type] || StandardRocket;
  return new Cls(params);
}

function typeList() {
  const sample = { dryMass: 5000, fuelMass: 90000, thrust: 1800, isp: 420 };
  return Object.entries(TYPES).map(([key, Cls]) => {
    const r = new Cls(sample);
    return { key, label: r.label, description: r.description };
  });
}

module.exports = { RocketDesign, StandardRocket, ScoutRocket, HeavyRocket, TYPES, RANGES, REQUIRED_DV, createRocket, typeList };
