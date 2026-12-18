'use strict';
// Proses asynchronous #2: baca/tulis file memakai fs.promises + async/await.
const fs = require('fs/promises');
const path = require('path');
const FILE = path.join(__dirname, '../../data/mission-log.jsonl');

async function appendLog(entry) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.appendFile(FILE, JSON.stringify({ time: new Date().toISOString(), ...entry }) + '\n');
}

async function readLog(limit = 20) {
  try {
    const text = await fs.readFile(FILE, 'utf8');
    return text.trim().split('\n').filter(Boolean).slice(-limit).map((l) => JSON.parse(l)).reverse();
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

module.exports = { appendLog, readLog };
