'use strict';
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const { sequelize } = require('./src/models');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);            // template inheritance: semua halaman memakai views/layout.ejs
app.set('layout', 'layout');
app.locals.title = 'Roket ke Pluto';
app.locals.fmt = (n, d = 0) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', require('./src/routes/api'));
app.use('/', require('./src/routes/web'));

app.use((req, res) => res.status(404).render('error', { title: 'Tidak ditemukan', message: 'Halaman tidak ditemukan.' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Kesalahan', message: 'Terjadi kesalahan di server.' });
});

(async () => {
  await sequelize.sync();           // buat tabel jika belum ada
  app.listen(PORT, () => console.log(`Roket ke Pluto berjalan di http://localhost:${PORT}`));
})();
