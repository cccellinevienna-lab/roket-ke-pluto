'use strict';
const router = require('express').Router();
const { Rocket, Mission } = require('../models');
const { createRocket } = require('../classes/RocketDesign');
const MissionAnalytics = require('../classes/MissionAnalytics');
const { appendLog } = require('../services/missionLog');

const analytics = new MissionAnalytics({ window: 3 });

// Pratinjau perhitungan langsung dari form (dipanggil fetch + async/await di browser)
router.get('/preview', (req, res) => {
  const q = req.query;
  const design = createRocket(q.type, { dryMass: q.dryMass, fuelMass: q.fuelMass, thrust: q.thrust, isp: q.isp });
  if (design.validate().length) return res.json({ errors: design.validate() });
  res.json(design.analyze());
});

// Simpan hasil misi dari game
router.post('/missions', async (req, res, next) => {
  try {
    const b = req.body;
    const rocket = await Rocket.findByPk(b.rocketId);
    if (!rocket) return res.status(404).json({ error: 'Roket tidak ditemukan' });
    const design = rocket.toDesign();
    const reachedIndex = Math.max(0, Math.min(MissionAnalytics.ROUTE.length - 1, parseInt(b.reachedIndex, 10) || 0));
    const hpLeft = Math.max(0, Math.min(design.hullHp(), Number(b.hpLeft) || 0));
    const fuelLeft = Math.max(0, Math.min(100, Number(b.fuelLeft) || 0));
    const score = analytics.score({ reachedIndex, hpLeft, hpMax: design.hullHp(), fuelPct: fuelLeft });
    const data = { rocketId: rocket.id, reachedIndex, reachedPlanet: MissionAnalytics.ROUTE[reachedIndex],
      success: !!b.success, hpLeft, fuelLeft, score, duration: Number(b.duration) || 0 };

    // dua proses async berjalan paralel: tulis database + tulis file log
    const [mission] = await Promise.all([
      Mission.create(data),
      appendLog({ rocket: rocket.name, ...data }),
    ]);
    const all = await Mission.findAll({ include: [{ model: Rocket, where: { astronautId: rocket.astronautId } }], order: [['createdAt', 'ASC']] });
    const summary = analytics.summary(all.map((m) => m.score));
    res.json({ id: mission.id, score, latestMA: summary.latestMA, growth: summary.growth });
  } catch (err) { next(err); }
});

module.exports = router;
