'use strict';
/**
 * Algoritma matematis untuk skor misi (CPMK-1):
 * normalisasi min-max, skor berbobot, moving average, growth rate.
 */
class MissionAnalytics {
  static ROUTE = ['Bumi', 'Bulan', 'Mars', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus', 'Pluto'];

  constructor({ window = 3, weights = { progress: 0.5, hp: 0.3, fuel: 0.2 } } = {}) {
    this.window = window;
    this.weights = weights;
  }

  /** Normalisasi min-max ke rentang 0..1 */
  static normalize(x, min, max) {
    if (max === min) return 0;
    return Math.min(1, Math.max(0, (x - min) / (max - min)));
  }

  /** Skor berbobot 0..100 dari progres rute, sisa HP, dan sisa bahan bakar */
  score({ reachedIndex, hpLeft, hpMax, fuelPct }) {
    const w = this.weights;
    const progress = MissionAnalytics.normalize(reachedIndex, 0, MissionAnalytics.ROUTE.length - 1);
    const hp = MissionAnalytics.normalize(hpLeft, 0, hpMax);
    const fuel = MissionAnalytics.normalize(fuelPct, 0, 100);
    return Math.round(100 * (w.progress * progress + w.hp * hp + w.fuel * fuel) * 10) / 10;
  }

  /** Moving average dengan jendela this.window */
  movingAverage(values) {
    return values.map((_, i) => {
      const slice = values.slice(Math.max(0, i - this.window + 1), i + 1);
      return Math.round((slice.reduce((a, b) => a + b, 0) / slice.length) * 10) / 10;
    });
  }

  /** Growth rate (%) misi terakhir dibanding sebelumnya */
  growthRate(values) {
    if (values.length < 2) return null;
    const prev = values[values.length - 2], last = values[values.length - 1];
    if (prev === 0) return null;
    return Math.round(((last - prev) / prev) * 1000) / 10;
  }

  /** Rata-rata pertumbuhan majemuk per misi (%) */
  averageGrowth(values) {
    if (values.length < 2 || values[0] <= 0) return null;
    const g = Math.pow(values[values.length - 1] / values[0], 1 / (values.length - 1)) - 1;
    return Math.round(g * 1000) / 10;
  }

  summary(values) {
    const ma = this.movingAverage(values);
    return {
      movingAverage: ma,
      latestMA: ma.length ? ma[ma.length - 1] : null,
      growth: this.growthRate(values),
      avgGrowth: this.averageGrowth(values),
      best: values.length ? Math.max(...values) : null,
    };
  }
}

module.exports = MissionAnalytics;
