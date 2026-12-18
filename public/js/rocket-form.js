// Form rakit roket: slider -> fetch ke /api/preview (async/await) -> tampilkan hasil hitungan dari server.
(function () {
  var form = document.getElementById('rocket-form');
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n, d) { return Number(n).toLocaleString('id-ID', { maximumFractionDigits: d || 0 }); };
  var timer = null;

  var colors = function () { return { body: $('colorBody').value, wing: $('colorWing').value, nose: $('colorNose').value }; };
  RocketArt.preview($('pv'), colors);

  function labels() {
    ['dryMass', 'fuelMass', 'thrust', 'isp'].forEach(function (k) {
      var el = $(k); $('v-' + k).textContent = fmt(el.value) + ' ' + el.dataset.unit;
    });
  }

  function query() {
    var fd = new FormData(form);
    return new URLSearchParams({ type: fd.get('type'), dryMass: fd.get('dryMass'), fuelMass: fd.get('fuelMass'), thrust: fd.get('thrust'), isp: fd.get('isp') });
  }

  async function update() {
    labels();
    try {
      var res = await fetch('/api/preview?' + query());
      var a = await res.json();
      if (a.errors) { $('msgs').innerHTML = a.errors.map(function (e) { return '<li class="bad">' + e + '</li>'; }).join(''); return; }
      $('o-m').textContent = fmt(a.totalMass) + ' kg';
      $('o-twr').textContent = fmt(a.twr, 2);
      $('o-dv').textContent = fmt(a.deltaV) + ' m/s';
      $('o-res').textContent = (a.reserve >= 0 ? '+' : '') + fmt(a.reserve) + ' m/s';
      $('o-hp').textContent = a.hp;
      $('o-p').textContent = a.chance + '%';
      var bar = $('o-bar'); bar.style.width = a.chance + '%';
      bar.style.background = a.chance >= 75 ? 'var(--mint)' : a.chance >= 40 ? 'var(--amber)' : 'var(--red)';
      $('msgs').innerHTML = a.advice.map(function (x) { return '<li class="' + x.level + '">' + x.text + '</li>'; }).join('');
      var top = a.advice.find(function (x) { return x.level === 'bad'; }) || a.advice.find(function (x) { return x.level === 'warn'; });
      $('botmsg').innerHTML = '<b>Taya:</b> ' + (top ? top.text : 'Roketmu layak terbang. Warnai dulu kalau mau, lalu simpan.');
    } catch (e) { console.error(e); }
  }

  form.addEventListener('input', function () { clearTimeout(timer); labels(); timer = setTimeout(update, 120); });
  update();
})();
