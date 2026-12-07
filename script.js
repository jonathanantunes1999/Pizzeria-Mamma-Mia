(function () {
  document.documentElement.classList.remove('no-js');

  // Aberto agora (hora de Lisboa)
  var H = {
    0: [[12, 0, 15, 0], [18, 0, 23, 0]],
    1: [],
    2: [[12, 0, 15, 30], [18, 0, 23, 0]],
    3: [[12, 0, 15, 0], [18, 0, 23, 0]],
    4: [[12, 0, 15, 0], [18, 0, 23, 0]],
    5: [[12, 0, 15, 0], [18, 0, 23, 0]],
    6: [[12, 0, 15, 0], [18, 0, 23, 0]]
  };
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function fmt(h, m) { return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + (m || 0); }

  function lisbonNow() {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { d: map[o.weekday], t: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }

  function update() {
    var el = document.getElementById('status');
    var tx = document.getElementById('status-text');
    if (!el || !tx) return;
    var n = lisbonNow();
    var today = H[n.d], i, s, e;

    document.querySelectorAll('.hours tr').forEach(function (r) {
      r.classList.toggle('today', Number(r.dataset.d) === n.d);
    });

    for (i = 0; i < today.length; i++) {
      s = today[i][0] * 60 + today[i][1];
      e = today[i][2] * 60 + today[i][3];
      if (n.t >= s && n.t < e) {
        el.className = 'status open';
        tx.textContent = 'Aberto agora · fecha às ' + fmt(today[i][2], today[i][3]);
        return;
      }
    }
    // próximo horário
    for (var k = 0; k < 7; k++) {
      var d = (n.d + k) % 7, slots = H[d];
      for (i = 0; i < slots.length; i++) {
        s = slots[i][0] * 60 + slots[i][1];
        if (k > 0 || s > n.t) {
          el.className = 'status closed';
          tx.textContent = 'Fechado · abre ' + (k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]) + ' às ' + fmt(slots[i][0], slots[i][1]);
          return;
        }
      }
    }
  }
  update();
  setInterval(update, 60000);

  // Reveal ao fazer scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
