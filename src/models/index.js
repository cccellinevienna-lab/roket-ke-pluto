'use strict';
// Sequelize ORM: 3 tabel dengan relasi one-to-many.
// Astronaut 1—N Rocket 1—N Mission
const fs = require('fs');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');
const { createRocket } = require('../classes/RocketDesign');

const dataDir = path.join(__dirname, '../../data');
fs.mkdirSync(dataDir, { recursive: true });

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(dataDir, 'roket.sqlite'),
  logging: false,
});

const Astronaut = sequelize.define('Astronaut', {
  name: { type: DataTypes.STRING(30), allowNull: false, unique: true },
});

const Rocket = sequelize.define('Rocket', {
  name: { type: DataTypes.STRING(30), allowNull: false },
  type: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'standard' },
  dryMass: { type: DataTypes.FLOAT, allowNull: false },
  fuelMass: { type: DataTypes.FLOAT, allowNull: false },
  thrust: { type: DataTypes.FLOAT, allowNull: false },
  isp: { type: DataTypes.FLOAT, allowNull: false },
  colorBody: { type: DataTypes.STRING(7), defaultValue: '#e8ecf5' },
  colorWing: { type: DataTypes.STRING(7), defaultValue: '#ff5d6c' },
  colorNose: { type: DataTypes.STRING(7), defaultValue: '#ff5d6c' },
});

const Mission = sequelize.define('Mission', {
  reachedIndex: { type: DataTypes.INTEGER, allowNull: false },
  reachedPlanet: { type: DataTypes.STRING(15), allowNull: false },
  success: { type: DataTypes.BOOLEAN, allowNull: false },
  hpLeft: { type: DataTypes.FLOAT, allowNull: false },
  fuelLeft: { type: DataTypes.FLOAT, allowNull: false },
  score: { type: DataTypes.FLOAT, allowNull: false },
  duration: { type: DataTypes.FLOAT, allowNull: false },
});

Astronaut.hasMany(Rocket, { foreignKey: 'astronautId', onDelete: 'CASCADE' });
Rocket.belongsTo(Astronaut, { foreignKey: 'astronautId' });
Rocket.hasMany(Mission, { foreignKey: 'rocketId', onDelete: 'CASCADE' });
Mission.belongsTo(Rocket, { foreignKey: 'rocketId' });

// Ubah baris database menjadi objek OOP (subclass RocketDesign sesuai tipe)
Rocket.prototype.toDesign = function () { return createRocket(this.type, this); };

module.exports = { sequelize, Astronaut, Rocket, Mission };
