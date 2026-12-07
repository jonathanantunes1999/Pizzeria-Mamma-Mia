(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hora de Lisboa + aberto agora ---------- */
  var H = {
    0: [[12, 0, 15, 0], [18, 0, 23, 0]], 1: [],
    2: [[12, 0, 15, 30], [18, 0, 23, 0]], 3: [[12, 0, 15, 0], [18, 0, 23, 0]],
    4: [[12, 0, 15, 0], [18, 0, 23, 0]], 5: [[12, 0, 15, 0], [18, 0, 23, 0]],
    6: [[12, 0, 15, 0], [18, 0, 23, 0]]
  };
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function fmt(h, m) { return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + (m || 0); }
  function lisbonNow() {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { d: map[o.weekday], h: parseInt(o.hour, 10) % 24, t: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function update() {
    var el = document.getElementById('status'), tx = document.getElementById('status-text');
    var n = lisbonNow(), today = H[n.d], i, s, e;
    document.querySelectorAll('.hours tr').forEach(function (r) { r.classList.toggle('today', Number(r.dataset.d) === n.d); });

    var dl = document.getElementById('dayline');
    if (dl) {
      dl.textContent = n.h < 12 ? 'Dia de praia? Passa cá ao almoço, ou liga e vai buscar.'
        : n.h < 17 ? 'Depois da praia, a pizza. Liga e já está pronta quando chegares.'
        : 'Pôr do sol feito, agora é pizza. Liga e vai buscar.';
    }
    if (!el || !tx) return;
    for (i = 0; i < today.length; i++) {
      s = today[i][0] * 60 + today[i][1]; e = today[i][2] * 60 + today[i][3];
      if (n.t >= s && n.t < e) { el.className = 'status open'; tx.textContent = 'Aberto agora · fecha às ' + fmt(today[i][2], today[i][3]); return; }
    }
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
  update(); setInterval(update, 60000);

  /* ---------- Reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Scroll: barra de progresso + sol ---------- */
  var bar = document.getElementById('progress'), sun = document.getElementById('sunG'), ticking = false;
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (sun && !reduce && y < 1400) sun.style.transform = 'translateY(' + Math.round(y * 0.22) + 'px)';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Carta real ---------- */
  var PIZZAS = [
    ['0A','Parma','Tomate, queijo e presunto.'],['0B','4 Queijos','Tomate e mistura de 4 queijos.'],['0C','Bacon','Tomate, queijo e bacon.'],
    ['1','Margarita','Tomate e queijo.'],['2','Salame','Tomate, queijo e salame.'],['3','Funghi','Tomate, queijo e cogumelos.'],
    ['4','Prociuto','Tomate, queijo e fiambre.'],['5','Cippola','Tomate, queijo e cebola.'],['6','Nappoli','Tomate, queijo e anchovas.'],
    ['7','Bolognese','Carne picada e queijo.'],['8','Paprika','Tomate, queijo e pimentos.'],['9','Tonno','Tomate, queijo e atum.'],
    ['10','Tonno Cippola','Tomate, queijo, atum e cebola.'],['11','Spinaci','Tomate, queijo, espinafres e alho.'],
    ['12','Salame Funghi','Tomate, queijo, salame e cogumelos.'],['13','Prociuto Funghi','Tomate, queijo, fiambre e cogumelos.'],
    ['14','Tonno Prociuto','Tomate, queijo, fiambre e atum.'],['15','4 Stagioni','Tomate, queijo, salame, fiambre, pimentos e cogumelos.'],
    ['16','Diavolo','Tomate, queijo, salame, pimentos e malagueta.'],
    ['17','Capricciosa','Tomate, queijo, salame, fiambre, cogumelos, anchovas, alcaparras e azeitonas.'],
    ['18','Gina','Tomate, queijo, fiambre, salame, atum e cebola.'],['19','Gamberi','Tomate, queijo, camarão e alho.'],
    ['20','Calzone','Fechada, com tomate, queijo, fiambre, salame, atum, cogumelos e alcachofras.'],
    ['21','Fruti di Mare','Tomate, queijo, marisco e alho.'],
    ['22','Mamma Mia','Tomate, queijo, fiambre, atum, pimentos, alcachofras, alcaparras, anchovas e alho.'],
    ['23','Hawai','Tomate, queijo, fiambre e ananás.'],['24','Broccoli','Tomate, queijo, fiambre e bróculos.'],
    ['25','Itália','Tomate, queijo, espinafres, cebola e pimentos.'],
    ['26','Deseree','Carne picada, queijo, salame, fiambre, cogumelos, ovo, salsichas e azeitonas.'],
    ['27','007','Tomate, queijo, salame, atum, fiambre, cogumelos, pimentos, alcachofras e azeitonas.'],
    ['28','Primavera','Tomate, queijo, espinafres, bróculos, alcachofras e ovo.'],['29','Tropical','Tomate, queijo, banana, ananás e laranja.']
  ];
  var CATS = [
    { id: 'massas', label: 'Massas', items: [
      ['30','Spaghetti Bolognese','Com carne picada.'],['31','Spaghetti Mar','Com molho de tomate, natas, mexilhão, berbigão, gambas e lulas.'],
      ['32','Spaghetti Carbonara','Com fiambre, natas e ovo.'],['33','Macarrão al Forno','Com carne picada, fiambre e queijo ao forno.'],
      ['34','Macarrão alla Pana','Com fiambre e natas.'],['35','Tortellini alla Pana','Massa com recheio de mistura de carnes, fiambre e natas.'],
      ['36','Tortellini Carbonara','Massa com recheio de mistura de carnes, fiambre, natas e ovo.'],
      ['37','Tortellini al Forno','Massa com recheio de mistura de carnes, carne picada e queijo ao forno.'],
      ['38','Tortellini Bolognese','Massa com recheio de mistura de carnes e carne picada.'],['39','Lasagne','Fiambre e carne picada, natas com queijo ao forno.'],
      ['40','Combinazione','Com lasagne, tortellini, macarrão, carne picada e queijo ao forno.'],['41','Macarrão 4 Queijos','Com 4 queijos sortidos em natas.'],
      ['42','Macarrão alla Chefe','Com fiambre, cogumelos, molho de tomate e natas.'],['43','Cannelonni','Rolos recheados com carne picada e queijo ao forno.'],
      ['44','Tagliettelle Bolognese','Com carne picada.'],['45','Tagliettelle Chefe','Com fiambre, cogumelos, molho de tomate e natas.'],
      ['46','Tagliettelle 4 Queijos','Com 4 queijos sortidos em natas.'],['45','Trio Pasta','3 massas sortidas com fiambre, cogumelos e queijo ao forno.']
    ]},
    { id: 'carnes', label: 'Carnes', items: [
      ['54','Carne de Porco à Alentejana','Carne frita com batata frita aos cubos, amêijoas e pickles.'],['55','Costeletas de Porco','Grelhadas com batata frita e legumes salteados.'],
      ['56','Bife à Casa','Bife frito com bacon, ovo e batata frita à rodela.'],['57','Bife Grelhado','Com batata frita, arroz e legumes salteados.'],
      ['58','Bitoque','Com ovo, batata frita, arroz e salada.'],['60','Entrecosto Grelhado','Com batata frita, arroz e salada ou legumes salteados.'],
      ['61','Bifinhos com Cogumelos e Natas','Com batata frita e arroz.'],['62','Costeleta de Novilho','Grelhada com batata frita, arroz e salada ou legumes salteados.'],
      ['90','Grelhada Mista','Com batata frita, arroz e salada ou legumes salteados.'],['91','Picanha à Casa','Com feijão preto, couve salteada, batata frita e arroz.'],
      ['92','Naco de Vitela','Grelhado com batata à murro e couve salteada.']
    ]},
    { id: 'peixes', label: 'Peixes', items: [
      ['48','Calamari Fritti','Aros de lulas fritos com salada.'],['49','Gamberoni Alla Grilla','Gambas grelhadas com salada.'],
      ['50','Bacalhau à Casa','No forno, com molho de cebolada e batata frita à rodela.'],['51','Bacalhau com Natas',''],
      ['52','Bacalhau à Lagareiro','Grelhado, com batata à murro e couve salteada.'],['53','Lulas Grelhadas','Com batata à murro e legumes salteados ou cozidos.'],
      ['70','Arroz de Polvo à Pescador','Com miolo de camarão e berbigão.'],
      ['71','Espetada de Tamboril com Gambas','Grelhada com couve salteada, batata à murro, vinagrete e açorda de gambas.'],
      ['72','Polvo à Lagareiro','Com batata à murro e couve salteada.'],['73','Arroz de Tamboril','Com miolo de camarão, berbigão e gambas.'],
      ['74','Peixe Grelhado ou Cozido','Com batata à murro e legumes. (Sob consulta)'],['76','Gambas Fritas','Com salada.'],
      ['77','Espetada de Lulas com Gambas','Grelhada com batatas à murro e legumes salteados ou cozidos.']
    ]},
    { id: 'saladas', label: 'Saladas', items: [
      ['63','Insalata Verde','Salada de alface e cebola.'],['64','Insalata Cetrioli','Salada de pepino e cebola.'],['65','Insalata Pomodori','Salada de tomate e cebola.'],
      ['66','Insalata Mista','Salada com alface, tomate, pepino, cebola e milho.'],['67','Insalata Tonno','Salada com alface, tomate, pepino, cebola, milho, atum e ovo.'],
      ['68','Insalata Mamma Mia','Salada com alface, tomate, pepino, cebola, milho, alcachofras, fiambre, queijo, azeitonas, atum, salame, pimento e ovo.'],
      ['69','Insalata Capricciosa','Salada com alface, tomate, pepino, cebola, milho, alcachofras, fiambre, queijo, azeitonas e ovo.'],
      ['75','Insalata Ceaser','Salada com alface, tomate, pepino, cebola, milho, cenoura, ovo, queijo fresco, croutons e molho ceaser.']
    ]}
  ];

  /* ---------- Pizzas desenhadas a partir dos ingredientes ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h) + 1; }
  function scatter(n, rMax, minD, seed) {
    var r = rng(seed), pts = [], tries = 0;
    while (pts.length < n && tries++ < 900) {
      var a = r() * Math.PI * 2, d = Math.sqrt(r()) * rMax, x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d, ok = true;
      for (var i = 0; i < pts.length; i++) { var dx = pts[i].x - x, dy = pts[i].y - y; if (dx * dx + dy * dy < minD * minD) { ok = false; break; } }
      if (ok) pts.push({ x: x, y: y, a: Math.round(r() * 360) });
    }
    return pts;
  }
  function T(p) { return 'transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + p.a + ')"'; }
  function G(p, inner) { return '<g ' + T(p) + '>' + inner + '</g>'; }

  var DRAW = {
    presunto: function (p) { return G(p, '<path d="M-10-4q5-6 10 0t10 0v7q-5 5-10 0t-10 0z" fill="#C25D63"/><path d="M-10-2q5-5 10 0t10 0" fill="none" stroke="#E79AA0" stroke-width="1.6"/>'); },
    bacon: function (p) { return G(p, '<path d="M-11-3q4-5 7 0t7 0 7 0v6q-4 5-7 0t-7 0-7 0z" fill="#9E3A2E"/><path d="M-11-1q4-4 7 0t7 0 7 0" fill="none" stroke="#E7B7A0" stroke-width="2"/>'); },
    salame: function (p) { return G(p, '<circle r="8.5" fill="#A12E23"/><circle r="8.5" fill="none" stroke="#7A1F18" stroke-width="1.4"/><g fill="#F0C9B8"><circle cx="-3" cy="-2" r="1.5"/><circle cx="3" cy="2" r="1.6"/><circle cx="2" cy="-4" r="1.2"/><circle cx="-3" cy="4" r="1.2"/></g>'); },
    cogumelos: function (p) { return G(p, '<path d="M-9 2a9 8 0 0 1 18 0z" fill="#CBB08A"/><rect x="-3" y="2" width="6" height="7" rx="2" fill="#EBDCC0"/>'); },
    fiambre: function (p) { return G(p, '<rect x="-9" y="-7" width="18" height="14" rx="2.5" fill="#EE9C9C"/><rect x="-9" y="-7" width="18" height="5" rx="2" fill="#F7BCBC" opacity=".7"/>'); },
    cebola: function (p) { return G(p, '<circle r="7" fill="none" stroke="#B2548E" stroke-width="2.6" opacity=".95"/><circle r="3.4" fill="none" stroke="#D98EBA" stroke-width="1.6"/>'); },
    anchovas: function (p) { return G(p, '<path d="M-10 0q5-6 10 0t10 0" fill="none" stroke="#5B3A24" stroke-width="3.2" stroke-linecap="round"/>'); },
    carne: function (p) { return G(p, '<circle cx="-4" cy="-2" r="3.2" fill="#6B3A22"/><circle cx="3" cy="2" r="3.6" fill="#7B4529"/><circle cx="4" cy="-4" r="2.4" fill="#5A2F1C"/><circle cx="-3" cy="5" r="2.4" fill="#6B3A22"/>'); },
    pimentos: function (p) { return G(p, '<path d="M-10 4q3-11 10-11t10 11" fill="none" stroke="#D7332A" stroke-width="4" stroke-linecap="round"/><path d="M-7 5q2-7 7-7" fill="none" stroke="#F0A64A" stroke-width="2.2" stroke-linecap="round"/>'); },
    atum: function (p) { return G(p, '<ellipse rx="10" ry="5" fill="#C9A27A"/><ellipse rx="6" ry="2.4" cy="-1" fill="#E0BE98" opacity=".7"/>'); },
    espinafres: function (p) { return G(p, '<path d="M0-10c9 3 10 15 0 20-10-5-9-17 0-20z" fill="#2B6B30"/><path d="M0-8v15" stroke="#7DBB6B" stroke-width="1.2"/>'); },
    alho: function (p) { return G(p, '<ellipse rx="3.6" ry="2.4" fill="#FFF7DD"/>'); },
    malagueta: function (p) { return G(p, '<path d="M-8-2q8-6 15 3" fill="none" stroke="#C81E1E" stroke-width="3.4" stroke-linecap="round"/><circle cx="-8" cy="-2" r="1.6" fill="#2F7A3A"/>'); },
    camarao: function (p) { return G(p, '<path d="M-8 4a9 9 0 1 1 14-8" fill="none" stroke="#F08A5D" stroke-width="5" stroke-linecap="round"/><path d="M6-4l4-3" stroke="#D45A32" stroke-width="2" stroke-linecap="round"/>'); },
    marisco: function (p) { return (hash('m' + p.a) % 2) ? G(p, '<ellipse rx="8" ry="5" fill="#2A2A3A"/><ellipse rx="5" ry="2.2" fill="#6E6E8A" opacity=".7"/>') : DRAW.camarao(p); },
    alcachofras: function (p) { return G(p, '<path d="M0-9c8 2 9 10 0 16-9-6-8-14 0-16z" fill="#8FA25A"/><path d="M0-7c3 4 3 8 0 11" stroke="#C7D58A" stroke-width="1.4" fill="none"/>'); },
    alcaparras: function (p) { return G(p, '<circle cx="-3" cy="0" r="2.6" fill="#5C8A3A"/><circle cx="3" cy="2" r="2.6" fill="#4F7A32"/><circle cx="1" cy="-4" r="2.2" fill="#5C8A3A"/>'); },
    azeitonas: function (p) { return G(p, '<circle r="5" fill="#2A1C14"/><circle r="1.9" fill="#E8C46A"/>'); },
    ananas: function (p) { return G(p, '<path d="M-8 6L-5-7H5L8 6z" fill="#F5D043"/><path d="M-4-5H4" stroke="#FFF0A0" stroke-width="2"/>'); },
    broculos: function (p) { return G(p, '<circle cx="-3" cy="-2" r="4.4" fill="#2F7A3A"/><circle cx="3" cy="-3" r="4" fill="#3B8F45"/><circle cx="0" cy="1" r="4.4" fill="#2B6B30"/><rect x="-1.4" y="2" width="2.8" height="6" rx="1" fill="#7DBB6B"/>'); },
    ovo: function (p) { return G(p, '<path d="M-8-1c-2-7 10-9 11-2 5 0 6 8-1 9-6 3-14 0-10-7z" fill="#FFFDF4"/><circle cx="0" cy="1" r="3.8" fill="#F2A81D"/>'); },
    salsichas: function (p) { return G(p, '<circle r="6.2" fill="#B5683F"/><circle r="3.6" fill="#D58A5C" opacity=".7"/>'); },
    banana: function (p) { return G(p, '<circle r="6" fill="#F6E58D"/><circle r="2" fill="#E3CC63"/>'); },
    laranja: function (p) { return G(p, '<path d="M-8 3a8 8 0 0 1 16 0z" fill="#F29A2E"/><path d="M0 3V-4M-5 3l-3-4M5 3l3-4" stroke="#FCD38A" stroke-width="1"/>'); }
  };
  var KEYS = [['presunto', /presunto/], ['bacon', /bacon/], ['salame', /salame/], ['cogumelos', /cogumelo/], ['fiambre', /fiambre/], ['cebola', /cebola/],
    ['anchovas', /anchova/], ['carne', /carne picada/], ['pimentos', /pimento/], ['atum', /atum/], ['espinafres', /espinafre/], ['alho', /alho/],
    ['malagueta', /malagueta/], ['camarao', /camar/], ['marisco', /marisco/], ['alcachofras', /alcachofra/], ['alcaparras', /alcaparra/],
    ['azeitonas', /azeitona/], ['ananas', /anan/], ['broculos', /br[óo]culos/], ['ovo', /\bovo\b/], ['salsichas', /salsicha/], ['banana', /banana/], ['laranja', /laranja/]];

  var BASE = '<circle cx="100" cy="100" r="97" fill="#B8742F"/><circle cx="100" cy="100" r="97" fill="none" stroke="#6E3F14" stroke-width="3" stroke-dasharray="1 8" opacity=".5"/>' +
    '<circle cx="100" cy="100" r="92" fill="#D9974A"/><circle cx="52" cy="40" r="5" fill="#8A4F1B" opacity=".55"/><circle cx="160" cy="150" r="6" fill="#8A4F1B" opacity=".5"/><circle cx="150" cy="44" r="4" fill="#8A4F1B" opacity=".5"/>' +
    '<circle cx="100" cy="100" r="80" fill="#C8321E"/>' +
    '<path d="M36 92c12-22 34-12 46-26 9-11 30-9 42 3 14 13 40 7 44 34 4 25-17 34-12 52-23 20-57 16-74 2-20-16-57-26-46-65z" fill="#F7E6AE"/>' +
    '<path d="M58 132c7-12 22-8 26-18 5-10 22-7 26 4s24 4 26 22c-16 16-48 20-78-8z" fill="#F1D88E" opacity=".85"/>';
  var QUATRO = '<path d="M44 78c14-20 44-22 56-6l-8 34-48-4z" fill="#FFF4C8" opacity=".95"/><path d="M104 70c18-8 42 4 46 26l-34 12z" fill="#F3B14C" opacity=".9"/>' +
    '<path d="M52 118l42-10 6 40c-20 8-44 2-48-30z" fill="#DDEBD8" opacity=".95"/><path d="M110 112l40-10c6 22-8 44-36 48z" fill="#F7E08A" opacity=".95"/>' +
    '<g fill="#7FA7C9" opacity=".8"><circle cx="76" cy="84" r="3"/><circle cx="82" cy="94" r="2.4"/><circle cx="70" cy="96" r="2"/></g>';

  function ingredients(desc) { return KEYS.filter(function (k) { return k[1].test(desc.toLowerCase()); }).map(function (k) { return k[0]; }); }

  function pizzaSVG(num, name, desc) {
    var label = 'Pizza ' + name;
    if (/calzone/i.test(name)) {
      return '<svg viewBox="0 0 200 200" role="img" aria-label="' + label + '"><path d="M14 128C14 44 186 44 186 128c-38 28-134 28-172 0z" fill="#B8742F"/>' +
        '<path d="M22 126C24 54 176 54 178 126c-34 22-122 22-156 0z" fill="#E2A257"/><path d="M40 112C50 76 150 76 160 112c-30 12-90 12-120 0z" fill="#EDB86F" opacity=".9"/>' +
        '<path d="M16 130c40 26 128 26 168 0" fill="none" stroke="#7A4515" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/>' +
        '<g fill="#8A4F1B" opacity=".55"><circle cx="70" cy="92" r="6"/><circle cx="122" cy="84" r="7"/><circle cx="96" cy="106" r="5"/><circle cx="144" cy="104" r="5"/></g>' +
        '<path d="M170 128c10 4 14 12 8 20-8-2-12-10-8-20z" fill="#F7E6AE"/></svg>';
    }
    var ing = ingredients(desc), out = BASE;
    if (/4 queijos/i.test(desc)) out += QUATRO;
    if (ing.length) {
      var total = Math.max(8, Math.min(30, ing.length * 6)), md = total > 18 ? 13 : 16;
      var pts = scatter(total, 66, md, hash(name));
      pts.forEach(function (p, i) { out += DRAW[ing[i % ing.length]](p); });
    }
    if (/carne picada, queijo/i.test(desc) && !ing.length) { /* sem extras */ }
    return '<svg viewBox="0 0 200 200" role="img" aria-label="' + label + '">' + out + '</svg>';
  }

  /* ---------- Pizzas: picker + palco ---------- */
  var picker = document.getElementById('picker'), stage = document.getElementById('pizzaStage');
  var nm = document.getElementById('pName'), ds = document.getElementById('pDesc'), pn = document.getElementById('pNum'), tg = document.getElementById('pTags');
  var q = document.getElementById('q'), pe = document.getElementById('pizzaEmpty');
  var rot = 0, cur = 0, btns = [];
  var TAGNAMES = { presunto: 'Presunto', bacon: 'Bacon', salame: 'Salame', cogumelos: 'Cogumelos', fiambre: 'Fiambre', cebola: 'Cebola', anchovas: 'Anchovas', carne: 'Carne picada', pimentos: 'Pimentos', atum: 'Atum', espinafres: 'Espinafres', alho: 'Alho', malagueta: 'Malagueta', camarao: 'Camarão', marisco: 'Marisco', alcachofras: 'Alcachofras', alcaparras: 'Alcaparras', azeitonas: 'Azeitonas', ananas: 'Ananás', broculos: 'Bróculos', ovo: 'Ovo', salsichas: 'Salsichas', banana: 'Banana', laranja: 'Laranja' };

  function select(i, focus) {
    cur = i; var p = PIZZAS[i];
    if (!reduce) { rot += 360; stage.style.transform = 'rotate(' + rot + 'deg)'; }
    stage.innerHTML = pizzaSVG(p[0], p[1], p[2]);
    pn.textContent = p[0]; nm.textContent = p[1]; ds.textContent = p[2];
    var tags = ingredients(p[2]).map(function (k) { return TAGNAMES[k]; });
    if (/4 queijos/i.test(p[2])) tags.unshift('4 queijos');
    tg.innerHTML = tags.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    btns.forEach(function (b, k) { b.setAttribute('aria-checked', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
    if (focus) btns[i].focus();
  }
  function visibleIdx() { var v = []; btns.forEach(function (b, k) { if (!b.hidden) v.push(k); }); return v; }
  PIZZAS.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio');
    b.dataset.s = (p[0] + ' ' + p[1] + ' ' + p[2]).toLowerCase();
    b.innerHTML = '<span class="thumb">' + pizzaSVG(p[0], p[1], p[2]).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"') + '</span>' +
      '<span class="opt-t"><h4><b>' + p[0] + '</b> ' + p[1] + '</h4><p>' + p[2] + '</p></span>';
    b.addEventListener('click', function () { select(i, false); });
    b.addEventListener('keydown', function (e) {
      var v = visibleIdx(), pos = v.indexOf(i), n = v.length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select(v[(pos + 1) % n], true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select(v[(pos + n - 1) % n], true); }
    });
    picker.appendChild(b); btns.push(b);
  });
  select(3, false);

  /* ---------- Outras categorias (tabs) ---------- */
  var tabs = document.getElementById('tabs'), dishes = document.getElementById('dishes'), de = document.getElementById('dishEmpty');
  var activeCat = 0, tabBtns = [];
  function renderDishes() {
    var c = CATS[activeCat], term = (q.value || '').trim().toLowerCase(), shown = 0;
    dishes.innerHTML = c.items.filter(function (d) { return !term || (d[0] + ' ' + d[1] + ' ' + d[2]).toLowerCase().indexOf(term) > -1; }).map(function (d) {
      shown++;
      return '<li><span class="dn">' + d[0] + '</span><div><h4>' + d[1] + '</h4>' + (d[2] ? '<p>' + d[2] + '</p>' : '') + '</div></li>';
    }).join('');
    de.hidden = shown > 0;
    dishes.setAttribute('aria-labelledby', 'tab-' + c.id);
  }
  CATS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'tab-' + c.id; b.setAttribute('role', 'tab'); b.className = 'tab';
    b.textContent = c.label;
    b.addEventListener('click', function () { setTab(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); setTab((activeCat + 1) % CATS.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setTab((activeCat + CATS.length - 1) % CATS.length, true); }
    });
    tabs.appendChild(b); tabBtns.push(b);
  });
  function setTab(i, focus) {
    activeCat = i;
    tabBtns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
    renderDishes(); if (focus) tabBtns[i].focus();
  }
  setTab(0);

  /* ---------- Pesquisa ---------- */
  q.addEventListener('input', function () {
    var term = q.value.trim().toLowerCase(), any = false;
    btns.forEach(function (b) { var hit = !term || b.dataset.s.indexOf(term) > -1; b.hidden = !hit; if (hit) any = true; });
    pe.hidden = any; renderDishes();
  });
})();
