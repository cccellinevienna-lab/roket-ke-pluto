'use strict';
const router = require('express').Router();
const { Astronaut, Rocket, Mission } = require('../models');
const { createRocket, typeList, RANGES, TYPES } = require('../classes/RocketDesign');
const MissionAnalytics = require('../classes/MissionAnalytics');
const { readLog } = require('../services/missionLog');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const analytics = new MissionAnalytics({ window: 3 });
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);
const notFound = (res) => res.status(404).render('error', { title: 'Tidak ditemukan', message: 'Data tidak ditemukan.' });

const DEFAULTS = { name: '', type: 'standard', dryMass: 5000, fuelMass: 90000, thrust: 1800, isp: 420,
  colorBody: '#e8ecf5', colorWing: '#ff5d6c', colorNose: '#ff5d6c' };

function parseRocket(b) {
  return {
    name: (b.name || '').trim().slice(0, 30) || 'Roket tanpa nama',
    type: TYPES[b.type] ? b.type : 'standard',
    dryMass: Number(b.dryMass), fuelMass: Number(b.fuelMass), thrust: Number(b.thrust), isp: Number(b.isp),
    colorBody: hex(b.colorBody, DEFAULTS.colorBody), colorWing: hex(b.colorWing, DEFAULTS.colorWing), colorNose: hex(b.colorNose, DEFAULTS.colorNose),
  };
}

function renderForm(res, { astronaut, rocket, mode, action, errors = [], status = 200 }) {
  res.status(status).render('rocket-form', {
    title: mode === 'new' ? 'Rakit roket' : 'Ubah roket', astronaut, rocket, mode, action,
    errors, ranges: RANGES, types: typeList(),
  });
}

// ---- Halaman 1: Home ----
router.get('/', (req, res) => res.render('home', { title: 'Selamat datang', error: req.query.error }));

router.post('/astronauts', wrap(async (req, res) => {
  const name = (req.body.name || '').trim().slice(0, 30);
  if (!name) return res.redirect('/?error=Nama%20astronaut%20belum%20diisi');
  const [astronaut] = await Astronaut.findOrCreate({ where: { name } });   // async query DB
  res.redirect(`/astronauts/${astronaut.id}/hangar`);
}));

// ---- Hangar: daftar roket (READ) ----
router.get('/astronauts/:id/hangar', wrap(async (req, res) => {
  const [astronaut, rockets] = await Promise.all([
    Astronaut.findByPk(req.params.id),
    Rocket.findAll({ where: { astronautId: req.params.id }, order: [['createdAt', 'DESC']] }),
  ]);
  if (!astronaut) return notFound(res);
  const items = rockets.map((r) => ({ rocket: r, a: r.toDesign().analyze() }));
  res.render('hangar', { title: 'Hangar', astronaut, items });
}));

// ---- Halaman 2: Form input (CREATE) ----
router.get('/astronauts/:id/rockets/new', wrap(async (req, res) => {
  const astronaut = await Astronaut.findByPk(req.params.id);
  if (!astronaut) return notFound(res);
  renderForm(res, { astronaut, rocket: DEFAULTS, mode: 'new', action: `/astronauts/${astronaut.id}/rockets` });
}));

router.post('/astronauts/:id/rockets', wrap(async (req, res) => {
  const astronaut = await Astronaut.findByPk(req.params.id);
  if (!astronaut) return notFound(res);
  const data = parseRocket(req.body);
  const errors = createRocket(data.type, data).validate();
  if (errors.length) return renderForm(res, { astronaut, rocket: data, mode: 'new', action: `/astronauts/${astronaut.id}/rockets`, errors, status: 400 });
  const rocket = await Rocket.create({ ...data, astronautId: astronaut.id });
  res.redirect(`/rockets/${rocket.id}`);
}));

// ---- Halaman 3: Hasil perhitungan (READ satu roket) ----
router.get('/rockets/:id', wrap(async (req, res) => {
  const rocket = await Rocket.findByPk(req.params.id, { include: [Astronaut] });
  if (!rocket) return notFound(res);
  const missions = await Mission.findAll({ where: { rocketId: rocket.id }, order: [['createdAt', 'DESC']], limit: 5 });
  res.render('rocket-result', { title: rocket.name, astronaut: rocket.Astronaut, rocket, a: rocket.toDesign().analyze(), missions });
}));

// ---- UPDATE ----
router.get('/rockets/:id/edit', wrap(async (req, res) => {
  const rocket = await Rocket.findByPk(req.params.id, { include: [Astronaut] });
  if (!rocket) return notFound(res);
  renderForm(res, { astronaut: rocket.Astronaut, rocket, mode: 'edit', action: `/rockets/${rocket.id}/update` });
}));

router.post('/rockets/:id/update', wrap(async (req, res) => {
  const rocket = await Rocket.findByPk(req.params.id, { include: [Astronaut] });
  if (!rocket) return notFound(res);
  const data = parseRocket(req.body);
  const errors = createRocket(data.type, data).validate();
  if (errors.length) return renderForm(res, { astronaut: rocket.Astronaut, rocket: { ...data, id: rocket.id }, mode: 'edit', action: `/rockets/${rocket.id}/update`, errors, status: 400 });
  await rocket.update(data);
  res.redirect(`/rockets/${rocket.id}`);
}));

// ---- DELETE ----
router.post('/rockets/:id/delete', wrap(async (req, res) => {
  const rocket = await Rocket.findByPk(req.params.id);
  if (!rocket) return notFound(res);
  const astronautId = rocket.astronautId;
  await rocket.destroy();
  res.redirect(`/astronauts/${astronautId}/hangar`);
}));

// ---- Game (hanya jika layak terbang) ----
router.get('/rockets/:id/fly', wrap(async (req, res) => {
  const rocket = await Rocket.findByPk(req.params.id, { include: [Astronaut] });
  if (!rocket) return notFound(res);
  const design = rocket.toDesign();
  if (!design.isFlightReady()) return res.redirect(`/rockets/${rocket.id}`);
  const cfg = {
    rocketId: rocket.id, rocketName: rocket.name, astronaut: rocket.Astronaut.name,
    twr: design.twr(), dv: design.deltaV(), hp: design.hullHp(), agility: design.agilityFactor,
    colors: { body: rocket.colorBody, wing: rocket.colorWing, nose: rocket.colorNose },
    hangarUrl: `/astronauts/${rocket.astronautId}/hangar`,
  };
  res.render('game', { layout: false, title: 'Misi', cfgJson: JSON.stringify(cfg).replace(/</g, '\\u003c'), cfg });
}));

// ---- Riwayat misi + analitik ----
router.get('/astronauts/:id/history', wrap(async (req, res) => {
  const astronaut = await Astronaut.findByPk(req.params.id);
  if (!astronaut) return notFound(res);
  const [missions, log] = await Promise.all([
    Mission.findAll({ include: [{ model: Rocket, where: { astronautId: astronaut.id } }], order: [['createdAt', 'ASC']] }),
    readLog(10),                       // baca file log (async)
  ]);
  const scores = missions.map((m) => m.score);
  const summary = analytics.summary(scores);
  const rows = missions.map((m, i) => ({ m, ma: summary.movingAverage[i] }));
  res.render('history', { title: 'Riwayat misi', astronaut, rows, summary, log, window: analytics.window });
}));

module.exports = router;
