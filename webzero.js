/* WebZero - logica fissa della pagina. Caricare in Fedrici/vzmap */
(function () {
  'use strict';
  var BASE = 'https://fedrici.github.io/vzmap/';
  var AUTORE = 'Emanuele Fedrici';
  var CONTATTO = ''; /* indirizzo pubblico per correzioni e rimozioni */
  var COLOR = { 4: '#DC2626', 3: '#EA580C', 2: '#CA8A04', 1: '#2563EB' };
  var RADIUS = { 4: 9, 3: 8, 2: 7, 1: 7 };
  var EMOJI = { 4: '🔴', 3: '🟠', 2: '🟡', 1: '🔵' };
  var LABEL = { 4: 'Critico / Impatto globale', 3: 'Alto / Impatto regionale', 2: 'Medio / Impatto nazionale-locale', 1: 'Basso / Evento puntuale' };
  var root = document.documentElement, body = document.body;
  var filter = 'all', tab = 'all', map = null, layer = null, events = [];

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  var main = $('main') || body;
  /* edizione pubblica: data-pubblica="bozza" oppure "ok" */
  var pub = body.dataset.pubblica;
  if (pub) $$('.media-box, main img').forEach(function (e) { e.remove(); });
  var vet = $('#vetrina-section'), dos = $('#dossiers-section'), extra = $('#extra-section');
  var cards = vet ? $$('.news-card', vet) : [];
  var arts = dos ? $$('.dossier-article', dos) : [];

  /* barre di attendibilita: si legge il testo "N/15 (X tier-1 · Y tier-2)" */
  var score = {};
  function drawBar(box) {
    var txt = box.textContent.trim();
    var n = txt.match(/(\d+)\s*\/\s*15/);
    if (!n) return null;
    var a = txt.match(/(\d+)\s*tier-?\s*1/i), b = txt.match(/(\d+)\s*tier-?\s*2/i);
    var total = +n[1], t1 = a ? +a[1] : total, t2 = b ? +b[1] : total - t1, bar = '';
    for (var i = 0; i < 15; i++) bar += '<span class="seg ' + (i < t1 ? 'seg-t1' : i < t1 + t2 ? 'seg-t2' : 'seg-empty') + '"></span>';
    box.innerHTML = '<div class="rel-bar" role="img" aria-label="Attendibilità ' + total + ' su 15">' + bar + '</div><div class="rel-meta mono">' + esc(txt) + '</div>';
    return total;
  }
  var cardScore = {};
  cards.forEach(function (c) { var r = $('.wz-rel', c); var n = r && drawBar(r); if (n != null) cardScore[c.dataset.id] = score[c.dataset.id] = n; });
  arts.forEach(function (d) { var r = $('.wz-rel', d); var n = r && drawBar(r); if (n != null) score[d.dataset.id] = d.dataset.kind === 'report' && score[d.dataset.id] > n ? score[d.dataset.id] : n; });
  cards.forEach(function (c) {
    var id = c.dataset.id;
    if (id in cardScore && score[id] !== cardScore[id]) $('.wz-rel', c).appendChild(el('div', 'wz-note mono', 'Dossier: ' + score[id] + '/15'));
  });

  /* scenari: si legge la riga "48/72h: A — 65% 🟠 · B — 25% 🔴 · C — 10% ⚫" */
  $$('.horizons-wrap .wz-scen').forEach(function (row) {
    var txt = row.textContent, h = txt.match(/^\s*([^:]+):/), v = {}, re = /\b([ABC])\s*—?\s*(\d+)\s*%\s*(🟠|🔴|🟡|⚫|🟢)?/g, m;
    while ((m = re.exec(txt))) v[m[1]] = { p: +m[2], e: m[3] || '' };
    var keys = Object.keys(v);
    if (!h || keys.length < 2) return;
    var fixed = {};
    var sum = keys.reduce(function (s, k) { return s + v[k].p; }, 0);
    if (keys.length === 2 && sum <= 100) {
      var miss = ['A', 'B', 'C'].filter(function (k) { return !v[k]; })[0];
      v[miss] = { p: 100 - sum, e: miss === 'C' ? '⚫' : '' }; fixed[miss] = true;
    } else if (sum !== 100 && sum > 0) {
      var done = 0;
      keys.forEach(function (k, i) { var p = i === keys.length - 1 ? 100 - done : Math.round(v[k].p * 100 / sum); if (p !== v[k].p) fixed[k] = true; v[k].p = p; done += p; });
    }
    var out = '<div class="horizon-lbl mono">' + esc(h[1].trim()) + '</div><div class="horizon-bars">';
    ['A', 'B', 'C'].forEach(function (k) {
      if (!v[k]) return;
      out += '<div class="sc-bar-item"><span class="sc-code mono">' + k + ' ' + v[k].e + '</span><div class="sc-track"><div class="sc-fill sc-' + k.toLowerCase() + '" style="width:' + v[k].p + '%"></div></div><span class="sc-pct mono">' + v[k].p + '%' + (fixed[k] ? '*' : '') + '</span></div>';
    });
    row.className = 'horizon-row';
    row.innerHTML = out + '</div>';
    if (Object.keys(fixed).length && !$('.wz-note', row.parentNode)) row.parentNode.appendChild(el('div', 'wz-note', '* valore ricalcolato perché la somma sia 100'));
  });

  /* dossier: ancore, badge, indice */
  var target = {};
  if (dos && arts.length) {
    var col = el('div', 'dossiers-col'), side = el('aside', 'dossier-sidebar', '<div class="side-title mono">Indice</div>');
    arts.forEach(function (d) {
      var id = d.dataset.id, rep = d.dataset.kind === 'report', name = rep ? 'Report' : 'Deep Dossier';
      d.id = (rep ? 'report-' : 'dossier-') + id;
      if (!target[id] || !rep) target[id] = { node: d, name: name };
      var k = $('.d-kicker', d), t = $('h2', d);
      if (k) {
        k.insertBefore(el('span', 'dossier-badge mono', name.toUpperCase() + ' [' + esc(id) + ']'), k.firstChild);
        var back = el('a', 'back-top mono', '↑ Torna alla Vetrina'); back.href = '#vetrina-section';
        back.onclick = function () { setTab('all'); };
        k.appendChild(back);
      }
      var link = el('a', 'side-link', '<span class="mono side-id">[' + esc(id) + ']</span><span class="side-ttl">' + esc(t ? t.textContent : name) + '</span>');
      link.href = '#' + d.id;
      side.appendChild(link);
      col.appendChild(d);
    });
    var wrap = el('div', 'dossiers-layout'); wrap.appendChild(side); wrap.appendChild(col);
    dos.classList.add('dossiers-section');
    dos.appendChild(el('h2', 'section-heading', 'Report e Deep Dossier'));
    dos.appendChild(wrap);
  }

  /* vetrina: apertura, griglia, pulsante */
  if (vet && cards.length) {
    var hero = cards.filter(function (c) { return c.dataset.id === '00'; })[0] || cards[0];
    var grid = el('div', 'vetrina-grid');
    cards.forEach(function (c) {
      var id = c.dataset.id, q = $('.quick-links', c);
      var foot = el('div', 'card-footer'); if (q) foot.appendChild(q);
      if (target[id]) {
        var b = el('button', 'btn-dossier', 'Apri ' + target[id].name + ' [' + esc(id) + '] →');
        b.onclick = function () { open(id); };
        foot.appendChild(b);
      }
      c.appendChild(foot);
      if (c !== hero) grid.appendChild(c);
    });
    hero.classList.add('hero-card');
    vet.appendChild(el('h2', 'section-heading', "Vetrina Ultim'ora"));
    vet.appendChild(hero);
    vet.appendChild(grid);
  }

  /* mappa: ID, coordinate e livello dal JSON; titolo, fonte e link dalla card */
  try { events = JSON.parse($('#wz-map').textContent); } catch (e) { events = []; }
  var mapSec = null;
  if (events.length) {
    mapSec = el('section', 'map-section-native', '<div id="native-map"></div><div class="map-legend"><div class="map-legend-items mono">' +
      [4, 3, 2, 1].map(function (l) { return '<span class="map-leg-item"><span class="leg-dot leg-l' + l + '"></span>' + LABEL[l] + '</span>'; }).join('') + '</div></div>');
    mapSec.id = 'map-section';
    main.insertBefore(mapSec, main.firstChild);
  }

  /* testata e navigazione */
  var head = el('header', 'masthead', '<div class="mast-left mast-brand"><div class="mast-title-row"><img class="mast-logo" src="' + BASE + 'vz-logo.png" alt="Logo VectorZero" onerror="this.style.display=\'none\'"><h1>VECTORZERO</h1></div><div class="mast-sub">' +
    esc(['Edizione Web OSINT', body.dataset.edizione, body.dataset.data].filter(Boolean).join(' · ')) +
    '</div></div><div class="mast-right"><span class="counter-pill mono" id="wz-count"></span><button class="btn-ui" id="wz-theme"></button><button class="btn-ui" id="wz-print">🖨️ Stampa / PDF</button></div>');
  var tabs = [['all', 'Prima Pagina'], mapSec && ['map', '🗺️ Mappa'], cards.length && ['vetrina', 'Vetrina'], arts.length && ['dossiers', 'Dossier e Report'], extra && ['extra', 'Fact-check e Briefing']].filter(Boolean);
  function has(t) { return cards.concat(arts).some(function (e) { return t.indexOf(e.dataset.topic) > -1; }); }
  var chips = [['all', 'Tutti'], ['high', 'Attendibilità ≥ 6/15'], has(['geopolitica']) && ['geopolitica', 'Geopolitica &amp; Conflitti'], has(['mercati', 'clima']) && ['mercati clima', 'Mercati &amp; Clima']].filter(Boolean);
  var nav = el('nav', 'nav-bar', '<div class="nav-inner"><div class="tabs">' +
    tabs.map(function (t) { return '<button class="tab-btn" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
    '</div><div class="filters"><input type="search" class="search-input" id="wz-search" placeholder="Cerca notizia, luogo, fonte, ID...">' +
    chips.map(function (c) { return '<button class="filter-chip" data-filter="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div></div>');
  body.insertBefore(nav, body.firstChild);
  body.insertBefore(head, nav);

  function setTab(t) {
    tab = t;
    $$('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === t); });
    [[mapSec, 'map'], [vet, 'vetrina'], [dos, 'dossiers'], [extra, 'extra']].forEach(function (p) { if (p[0]) p[0].classList.toggle('hidden', t !== 'all' && t !== p[1]); });
    if (map) setTimeout(function () { map.invalidateSize(); }, 60);
  }
  function open(id) {
    var t = target[id]; if (!t) return;
    if (tab !== 'all' && tab !== 'dossiers') setTab('all');
    t.node.classList.remove('hidden');
    t.node.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var index = cards.concat(arts).map(function (e) { return { node: e, id: e.dataset.id, topic: e.dataset.topic || '', text: ('[' + e.dataset.id + '] ' + e.textContent).toLowerCase() }; });
  function passes(id, topic, text) {
    var q = $('#wz-search').value.trim().toLowerCase();
    if (q && text.indexOf(q) < 0) return false;
    if (filter === 'high') return (score[id] || 0) >= 6;
    return filter === 'all' || filter.split(' ').indexOf(topic) > -1;
  }
  function apply() {
    var ok = {};
    /* una notizia resta o sparisce intera: basta che passi la card o il dossier */
    index.forEach(function (x) { if (passes(x.id, x.topic || topicOf(x.id), x.text)) ok[x.id] = true; });
    index.forEach(function (x) { x.node.classList.toggle('hidden', !ok[x.id]); });
    $$('.side-link').forEach(function (a) { a.classList.toggle('hidden', !ok[a.hash.split('-')[1]]); });
    var shown = events.filter(function (ev) { return ok[ev.id]; });
    markers(shown);
    var v = cards.filter(function (c) { return ok[c.dataset.id]; }).length, d = arts.filter(function (a) { return ok[a.dataset.id]; }).length;
    $('#wz-count').textContent = [v + ' Vetrina', events.length && shown.length + ' Mappa', arts.length && d + ' Dossier'].filter(Boolean).join(' · ');
  }
  function topicOf(id) { var c = cards.filter(function (x) { return x.dataset.id === id; })[0]; return c ? c.dataset.topic : ''; }

  function markers(list) {
    if (!layer) return;
    layer.clearLayers();
    var used = {};
    list.forEach(function (ev) {
      var card = cards.filter(function (c) { return c.dataset.id === ev.id; })[0];
      var a = card && $('.card-title a', card), t = card && $('.card-title', card), src = card && $('.source-meta a', card);
      var key = ev.lat.toFixed(1) + ',' + ev.lon.toFixed(1), k = used[key] || 0; used[key] = k + 1;
      var m = L.circleMarker([ev.lat + k * 0.8, ev.lon + k * 0.8], { radius: RADIUS[ev.level] || 7, color: '#FFFFFF', weight: 1.5, fillColor: COLOR[ev.level] || COLOR[1], fillOpacity: 0.92 });
      m.bindTooltip(esc('[' + ev.id + '] ' + ev.place), { direction: 'top' });
      var pop = el('div', '', '<div class="vz-pop-head mono">' + (EMOJI[ev.level] || '') + ' <strong>[' + esc(ev.id) + ']</strong> ' + esc(ev.place) + '</div><div class="vz-pop-title">' + esc(t ? t.textContent : '') + '</div><div class="vz-pop-actions">' +
        (a ? '<a href="' + esc(a.getAttribute('href')) + '" target="_blank" rel="noopener">' + esc(src ? src.textContent : 'Fonte') + ' ↗</a>' : '') + '</div>');
      if (target[ev.id]) {
        var b = el('button', 'vz-pop-btn', (target[ev.id].name === 'Report' ? 'Report' : 'Dossier') + ' [' + esc(ev.id) + '] →');
        b.onclick = function () { open(ev.id); };
        $('.vz-pop-actions', pop).appendChild(b);
      }
      m.bindPopup(pop, { maxWidth: 290 });
      m.addTo(layer);
    });
  }
  function initMap() {
    map = L.map('native-map', { center: [28, 22], zoom: 2, minZoom: 1, worldCopyJump: true, scrollWheelZoom: false });
    function osmTiles() { return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', referrerPolicy: 'strict-origin-when-cross-origin', maxZoom: 18 }); }
    if (pub) osmTiles().addTo(map);
    else {
      var osm = false;
      var tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 18 });
      tiles.on('tileerror', function () {
        if (osm) return; osm = true; map.removeLayer(tiles);
        osmTiles().addTo(map);
      });
      tiles.addTo(map);
    }
    layer = L.layerGroup().addTo(map);
    apply();
  }
  if (mapSec) {
    var lc = el('link'); lc.rel = 'stylesheet'; lc.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(lc);
    var ls = el('script'); ls.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; ls.onload = initMap;
    ls.onerror = function () { $('#native-map').innerHTML = '<div class="vz-map-fallback">Mappa non disponibile senza connessione.</div>'; };
    document.head.appendChild(ls);
  }

  if (pub) {
    var ok = pub === 'ok';
    if (!ok) body.insertBefore(el('div', 'wz-bozza', 'BOZZA DA RIVEDERE · non pubblicare'), body.firstChild);
    body.appendChild(el('footer', 'wz-legale',
      '<p><strong>Nota sui contenuti.</strong> Testi elaborati con strumenti di intelligenza artificiale a partire da fonti pubbliche' +
      (ok ? ' e rivisti da ' + esc(AUTORE) + ', che ne cura la pubblicazione' : '') + '. Possono contenere errori: fanno fede le fonti originali, linkate in ogni notizia. Sintesi e traduzioni non sostituiscono gli articoli citati.</p>' +
      '<p>I diritti su articoli, marchi e citazioni restano dei rispettivi titolari. Pubblicazione senza scopo di lucro.' +
      (CONTATTO ? ' Correzioni e richieste di rimozione: <a href="mailto:' + esc(CONTATTO) + '">' + esc(CONTATTO) + '</a>.' : '') + '</p>'));
  }

  /* tema: quello scritto nel comando prevale su quello salvato */
  function theme(t) { root.setAttribute('data-theme', t); $('#wz-theme').textContent = t === 'dark' ? '☀️ Tema Chiaro' : '🌙 Tema Scuro'; }
  var saved = null; try { saved = localStorage.getItem('vz_theme'); } catch (e) {}
  theme(root.getAttribute('data-theme') || saved || 'light');
  $('#wz-theme').onclick = function () { var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; theme(t); try { localStorage.setItem('vz_theme', t); } catch (e) {} };
  $('#wz-print').onclick = function () { window.print(); };
  $$('.tab-btn').forEach(function (b) { b.onclick = function () { setTab(b.dataset.tab); }; });
  $$('.filter-chip').forEach(function (b) {
    b.onclick = function () { filter = b.dataset.filter; $$('.filter-chip').forEach(function (c) { c.classList.toggle('active', c === b); }); apply(); };
  });
  $('#wz-search').oninput = apply;
  $('.filter-chip').classList.add('active');
  setTab('all');
  apply();
})();
