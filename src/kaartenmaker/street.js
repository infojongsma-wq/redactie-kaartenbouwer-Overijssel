/* RTV Oost Kaartenmaker — straatkaart. Tekent een OpenStreetMap-ondergrond in huisstijl (MapLibre + OpenFreeMap)
   met daaroverheen markers, routes en vormen. Gebruikt door de bouwer én door elke geëxporteerde straatkaart. */
(function () {
'use strict';
var RK = window.RTVKaart;
/* Wissel deze adressen om als de redactie een eigen tegelserver gaat gebruiken (OpenMapTiles-schema). */
var CONF = { tilejson: 'https://tiles.openfreemap.org/planet', glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', lib: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js' };
var LAYERS = [['roads', 'Wegen', ''], ['roadLabels', 'Straatnamen en wegnummers', ''], ['paths', 'Paden en fietspaden', ''], ['green', 'Bos en groen', 'Bos, parken, natuurgebieden en gras'], ['water', 'Water en rivieren', ''], ['rail', 'Spoorlijnen', ''], ['buildings', 'Gebouwen', 'Zichtbaar vanaf wijkniveau'], ['built', 'Bebouwd gebied', 'Lichte tint voor woonwijken en bedrijventerreinen'], ['places', 'Plaatsnamen', ''], ['borders', 'Grenzen', 'Land, provincie en gemeente']];
var CSS = '.rk-st{overflow:hidden}.rk-st .rk-mapbox{position:absolute;overflow:hidden}.rk-st .rk-s{position:relative;pointer-events:none;z-index:1}.rk-ovs{position:absolute;pointer-events:none;overflow:hidden;z-index:1;font-family:Roobert,Arial,Helvetica,sans-serif}.rk-ovs .rk-m,.rk-ovs .rk-g>*,.rk-ovs .rk-h{pointer-events:auto;cursor:pointer}.rk-ovs .rk-h{cursor:move}.rk-ovs .rk-hm{cursor:copy}.rk-ovs.rk-busy *{pointer-events:none!important}.rk-ovs.rk-busy .rk-h{pointer-events:auto!important}.rk-ovs.rk-busy .rk-hm,.rk-ovs.rk-busy [data-hr]{display:none}.rk-st .rk-z,.rk-st .rk-tip{z-index:3}' +
  '.maplibregl-map{overflow:hidden;-webkit-tap-highlight-color:transparent}.maplibregl-canvas-container,.maplibregl-canvas{position:absolute;left:0;top:0}.maplibregl-canvas{outline:0}.maplibregl-canvas-container.maplibregl-interactive{cursor:grab;user-select:none;-webkit-user-select:none}.maplibregl-canvas-container.maplibregl-interactive:active{cursor:grabbing}.rk-pick .maplibregl-canvas-container.maplibregl-interactive{cursor:crosshair}' +
  '.maplibregl-control-container{display:none}' +
  '.maplibregl-cooperative-gesture-screen{background:rgba(19,23,32,.55);position:absolute;inset:0;display:flex;justify-content:center;align-items:center;color:#fff;padding:1rem;font:600 15px/1.3 Roobert,Arial,sans-serif;text-align:center;z-index:99;pointer-events:none;opacity:0;transition:opacity 1s ease 1s}.maplibregl-cooperative-gesture-screen.maplibregl-show{opacity:1;transition:opacity .05s}.maplibregl-cooperative-gesture-screen .maplibregl-mobile-message{display:none}@media (hover:none),(pointer:coarse){.maplibregl-cooperative-gesture-screen .maplibregl-desktop-message{display:none}.maplibregl-cooperative-gesture-screen .maplibregl-mobile-message{display:block}}' +
  '.rk-msg{padding:40px 24px;text-align:center;font:500 14px/1.5 Roobert,Arial,sans-serif;color:#566074}';
var LOCALE = { 'CooperativeGesturesHandler.WindowsHelpText': 'Houd Ctrl ingedrukt en scrol om te zoomen', 'CooperativeGesturesHandler.MacHelpText': 'Houd ⌘ ingedrukt en scrol om te zoomen', 'CooperativeGesturesHandler.MobileHelpText': 'Gebruik twee vingers om de kaart te verschuiven' };
var loading = null;

function load() {
  if (window.maplibregl) return Promise.resolve();
  if (!loading) loading = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = CONF.lib; s.onload = function () { window.maplibregl ? ok() : no(new Error('maplibre')); }; s.onerror = function () { loading = null; no(new Error('maplibre')); }; document.head.appendChild(s); });
  return loading;
}
/* MapLibre tekent met WebGL. Staat dat uit, dan blijft de kaart wit; liever een melding */
var gl = null;
function webgl() {
  if (gl) return gl;
  try { var c = document.createElement('canvas'), x = c.getContext('webgl2') || c.getContext('webgl'), e = x && x.getExtension('WEBGL_lose_context'); gl = !!x; if (e) e.loseContext(); } catch (er) { gl = false; }
  return gl;
}
/* Kan deze omgeving de kaart tekenen en de kaarttegels bereiken? */
function available() { return load().then(function () { if (!webgl()) throw new Error('webgl'); return fetch(CONF.tilejson).then(function (r) { if (!r.ok) throw new Error('tiles'); return true; }); }); }
function css() { if (!document.getElementById('rk-css')) { var a = document.createElement('style'); a.id = 'rk-css'; a.textContent = RK.CSS; document.head.appendChild(a); } if (!document.getElementById('rk-css-st')) { var b = document.createElement('style'); b.id = 'rk-css-st'; b.textContent = CSS; document.head.appendChild(b); } }
function defaults() { return { view: { lon: 6.0944, lat: 52.5125, zoom: 13.2 }, layers: { roads: true, roadLabels: true, paths: false, green: true, water: true, rail: true, buildings: true, built: true, places: true, borders: false } }; }

/* ---------- kaartstijl in huisstijl ---------- */
function zw(stops, add) { var a = ['interpolate', ['exponential', 1.5], ['zoom']]; stops.forEach(function (s) { a.push(s[0], s[1] + (add ? (s[0] < 10 ? 0.7 : s[0] < 14 ? 1.4 : 2) : 0)); }); return a; }
function style(cfg) {
  var T = RK.themeOf(cfg), c = T.st, L = (cfg.street && cfg.street.layers) || defaults().layers, ly = [], name = ['coalesce', ['get', 'name:nl'], ['get', 'name']];
  function add(id, type, sl, filter, paint, layout, minzoom) { var l = { id: id, type: type, source: 'omt', 'source-layer': sl, paint: paint || {} }; if (filter) l.filter = filter; if (layout) l.layout = layout; if (minzoom) l.minzoom = minzoom; ly.push(l); }
  if (!T.clear) ly.push({ id: 'bg', type: 'background', paint: { 'background-color': c.land } });
  if (L.built) add('built', 'fill', 'landuse', ['in', 'class', 'residential', 'suburb', 'neighbourhood', 'industrial', 'commercial', 'retail'], { 'fill-color': c.built });
  if (L.green) {
    add('park', 'fill', 'park', null, { 'fill-color': c.grass, 'fill-opacity': 0.7 });
    add('grass', 'fill', 'landcover', ['in', 'class', 'grass', 'wetland'], { 'fill-color': c.grass });
    add('green-use', 'fill', 'landuse', ['in', 'class', 'cemetery', 'pitch', 'stadium', 'playground', 'garden'], { 'fill-color': c.grass });
    add('wood', 'fill', 'landcover', ['==', 'class', 'wood'], { 'fill-color': c.wood });
  }
  if (L.water) {
    add('waterway', 'line', 'waterway', ['!=', 'brunnel', 'tunnel'], { 'line-color': c.water, 'line-width': ['interpolate', ['exponential', 1.4], ['zoom'], 8, ['match', ['get', 'class'], 'river', 1.2, 0.4], 14, ['match', ['get', 'class'], 'river', 5, 'canal', 3.5, 1.4], 18, ['match', ['get', 'class'], 'river', 14, 'canal', 10, 4]] }, { 'line-cap': 'round', 'line-join': 'round' });
    add('water', 'fill', 'water', ['!=', 'brunnel', 'tunnel'], { 'fill-color': c.water });
  }
  if (L.buildings) add('building', 'fill', 'building', null, { 'fill-color': c.bldg, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.2, 1] }, null, 13);
  if (L.paths) add('path', 'line', 'transportation', ['in', 'class', 'path', 'track'], { 'line-color': c.path, 'line-width': zw([[13, 0.6], [16, 1.6], [18, 3]]), 'line-dasharray': [2.5, 1.5] }, { 'line-join': 'round' }, 13);
  var RD = [['minor', ['in', 'class', 'minor', 'service'], [[12, 0.4], [14, 2.2], [16, 7.5], [18, 22]], 12, c.road, c.rcase],
            ['mid', ['in', 'class', 'tertiary', 'secondary'], [[9, 0.5], [12, 2], [14, 4.6], [16, 10.5], [18, 28]], 9, c.major, c.rcase],
            ['main', ['in', 'class', 'primary', 'trunk'], [[6, 0.5], [10, 1.7], [12, 2.8], [14, 6], [16, 13], [18, 32]], 6, c.major, c.mcase],
            ['mway', ['==', 'class', 'motorway'], [[5, 0.6], [8, 1.5], [10, 2.3], [12, 3.4], [14, 7], [16, 15], [18, 34]], 4, c.mway, c.wcase]];
  if (L.roads) {
    RD.forEach(function (r) { add('rc-' + r[0], 'line', 'transportation', r[1], { 'line-color': r[5], 'line-width': zw(r[2], true) }, { 'line-cap': 'round', 'line-join': 'round' }, r[3] + (r[0] === 'minor' ? 1 : 0)); });
    RD.forEach(function (r) { add('rf-' + r[0], 'line', 'transportation', r[1], { 'line-color': r[4], 'line-width': zw(r[2]) }, { 'line-cap': 'round', 'line-join': 'round' }, r[3]); });
  }
  if (L.rail) {
    add('rail', 'line', 'transportation', ['all', ['==', 'class', 'rail'], ['!has', 'service']], { 'line-color': c.rail, 'line-width': zw([[7, 0.5], [12, 1.1], [15, 2.6], [18, 5]]) }, { 'line-join': 'round' }, 7);
    add('rail-dash', 'line', 'transportation', ['all', ['==', 'class', 'rail'], ['!has', 'service']], { 'line-color': c.land, 'line-width': zw([[12, 0.5], [15, 1.4], [18, 3]]), 'line-dasharray': [3, 3] }, { 'line-join': 'round' }, 12.5);
  }
  if (L.borders) add('border', 'line', 'boundary', ['all', ['<=', 'admin_level', 8], ['!=', 'maritime', 1]], { 'line-color': c.border, 'line-opacity': 0.75, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, ['match', ['get', 'admin_level'], 2, 1.4, 4, 0.9, 0], 12, ['match', ['get', 'admin_level'], 2, 2.6, 4, 2, 8, 1.3, 0]], 'line-dasharray': [3, 2] }, { 'line-join': 'round' });
  var txt = function (font, size, color, extra) { var o = { 'text-field': name, 'text-font': ['Noto Sans ' + font], 'text-size': size, 'text-max-width': 8 }; for (var k in extra || {}) o[k] = extra[k]; return [{ 'text-color': color, 'text-halo-color': c.halo, 'text-halo-width': 1.6 }, o]; };
  var t;
  if (L.water) { t = txt('Italic', ['interpolate', ['linear'], ['zoom'], 10, 11, 16, 14], !T.mDark ? '#3D74E0' : c.label, { 'symbol-placement': 'line', 'text-letter-spacing': 0.1, 'symbol-spacing': 380 }); add('l-waterway', 'symbol', 'waterway', ['in', 'class', 'river', 'canal'], t[0], t[1], 10); t = txt('Italic', 12, !T.mDark ? '#3D74E0' : c.label); add('l-water', 'symbol', 'water_name', null, t[0], t[1], 9); }
  if (L.roadLabels && L.roads) {
    t = txt('Bold', ['interpolate', ['linear'], ['zoom'], 8, 9.5, 14, 11.5], c.label, { 'text-field': ['get', 'ref'], 'symbol-placement': 'line', 'text-rotation-alignment': 'viewport', 'symbol-spacing': 420, 'text-padding': 12 }); add('l-ref', 'symbol', 'transportation_name', ['all', ['has', 'ref'], ['in', 'class', 'motorway', 'trunk', 'primary']], t[0], t[1], 8);
    t = txt('Regular', ['interpolate', ['linear'], ['zoom'], 12, 10, 17, 13.5], c.label, { 'symbol-placement': 'line', 'text-letter-spacing': 0.02 }); add('l-road-main', 'symbol', 'transportation_name', ['in', 'class', 'primary', 'secondary', 'tertiary', 'trunk'], t[0], t[1], 12);
    t = txt('Regular', ['interpolate', ['linear'], ['zoom'], 14, 10, 18, 13.5], c.label, { 'symbol-placement': 'line' }); add('l-road-minor', 'symbol', 'transportation_name', ['in', 'class', 'minor', 'service'], t[0], t[1], 14.5);
  }
  if (L.places) {
    t = txt('Regular', ['interpolate', ['linear'], ['zoom'], 12, 10.5, 16, 13.5], c.label, { 'text-letter-spacing': 0.06 }); add('l-suburb', 'symbol', 'place', ['in', 'class', 'suburb', 'quarter', 'neighbourhood', 'hamlet', 'isolated_dwelling'], t[0], t[1], 11.5);
    t = txt('Regular', ['interpolate', ['linear'], ['zoom'], 10, 11, 15, 15.5], c.place); add('l-village', 'symbol', 'place', ['==', 'class', 'village'], t[0], t[1], 9.5);
    t = txt('Bold', ['interpolate', ['linear'], ['zoom'], 7, 11, 14, 18], c.place); add('l-town', 'symbol', 'place', ['==', 'class', 'town'], t[0], t[1], 6.5);
    t = txt('Bold', ['interpolate', ['linear'], ['zoom'], 5, 11.5, 13, 21], c.place); add('l-city', 'symbol', 'place', ['==', 'class', 'city'], t[0], t[1], 3);
  }
  return { version: 8, glyphs: CONF.glyphs, sources: { omt: { type: 'vector', url: CONF.tilejson, attribution: '© OpenStreetMap' } }, layers: ly };
}
function zadj(w) { return Math.log(Math.max(120, w) / 800) / Math.LN2; }
var CAM = { nl: { lon: 5.25, lat: 52.2, zoom: 6.35 }, ov: { lon: 6.43, lat: 52.45, zoom: 8.45 } };
/* camerastand op tijdstip t (null = eindbeeld): zoomt in op het eindpunt */
function camAt(cfg, t) {
  var v = (cfg.street && cfg.street.view) || defaults().view, TL = t != null ? RK.timeline(cfg) : null, a = cfg.anim || {};
  if (!TL || TL.cam[1] <= TL.cam[0]) return v;
  var st = a.cam === 'out' ? { lon: v.lon, lat: v.lat, zoom: v.zoom - 3.2 } : CAM[a.cam]; if (!st || st.zoom > v.zoom - 0.4) return v;
  var p = RK.eio(Math.max(0, Math.min(1, (t - TL.cam[0]) / (TL.cam[1] - TL.cam[0])))), z = st.zoom + (v.zoom - st.zoom) * p, u = (Math.pow(2, -z) - Math.pow(2, -v.zoom)) / (Math.pow(2, -st.zoom) - Math.pow(2, -v.zoom));
  return { lon: v.lon + (st.lon - v.lon) * u, lat: v.lat + (st.lat - v.lat) * u, zoom: z };
}
function idle(map) { return new Promise(function (ok) { var done = false, f = function () { if (!done) { done = true; ok(); } }; map.once('idle', f); map.triggerRepaint(); setTimeout(f, 6000); }); }
function styleKey(cfg) { return cfg.theme + (cfg.letters || '') + JSON.stringify((cfg.street || {}).layers || {}); }
function mapOpts(cfg, el, o) {
  var v = (cfg.street && cfg.street.view) || defaults().view;
  return { container: el, style: style(cfg), center: [v.lon, v.lat], zoom: v.zoom + zadj(o.mw || 800), minZoom: 5, maxZoom: 19, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: o.snap ? 0 : 200, locale: LOCALE, interactive: !o.snap && !(o.embed && (cfg.show || {}).pan === false), cooperativeGestures: !!o.embed, pixelRatio: o.px, preserveDrawingBuffer: !!o.snap };
}
function projOf(map, ox, oy) { var c = map.getCenter(); return { X: function (lon) { return ox + map.project([lon, c.lat]).x; }, Y: function (lat) { return oy + map.project([c.lng, lat]).y; }, toLL: function (x, y) { var p = map.unproject([x - ox, y - oy]); return [p.lng, p.lat]; } }; }

/* ---------- interactief ---------- */
function mount(el, cfg, o) {
  o = o || {}; css();
  if (!window.maplibregl) { el.innerHTML = '<div class="rk-msg">De kaart kan niet worden geladen. Controleer de internetverbinding.</div>'; return { update: function () {}, destroy: function () {}, fail: true }; }
  if (!webgl()) { el.innerHTML = '<div class="rk-msg">Deze kaart kan hier niet worden getoond, omdat WebGL uit staat in deze browser. Open de pagina in een andere browser of op een ander apparaat.</div>'; return { update: function () {}, destroy: function () {}, fail: true }; }
  el.innerHTML = '<div class="rk-w rk-st"><div class="rk-mapbox"></div><div class="rk-s"></div><svg class="rk-ovs" xmlns="http://www.w3.org/2000/svg"></svg><div class="rk-tip" role="status"></div><div class="rk-z"><button type="button" data-z="in" aria-label="Inzoomen">+</button><button type="button" data-z="out" aria-label="Uitzoomen">−</button><button type="button" data-z="play" aria-label="Animatie opnieuw afspelen" title="Opnieuw afspelen">↻</button></div><div class="rk-sr"></div></div>';
  var w = el.firstChild, box = w.firstChild, host = box.nextSibling, ovs = host.nextSibling, tip = ovs.nextSibling, zb = tip.nextSibling, sr = w.lastChild, fr, raf = 0, dead = false, pinned = null, key = styleKey(cfg), drag = null, animT = null;
  var pl = RK.player(function () { return cfg; }, function (t) { setTime(t); });
  function setTime(t) { animT = t; if (!map) return; var c = camAt(cfg, t); map.jumpTo({ center: [c.lon, c.lat], zoom: c.zoom + zadj(curW) }); draw(); }
  var map = null, curW = 0;
  function layout() {
    if (dead) return; var fx = o.fixed, W = fx ? fx[0] : Math.max(260, Math.round(el.clientWidth || 600));
    fr = RK.compose(cfg, { focus: [] }, W, fx ? fx[1] : null, { slot: true, logo: o.logo }); host.innerHTML = fr.svg;
    var m = fr.map, svg = host.firstChild; svg.style.width = W + 'px'; svg.style.height = fr.h + 'px'; w.style.width = fx ? W + 'px' : ''; w.className = 'rk-w rk-st' + (fr.theme.mDark ? ' rk-lt' : '') + (o.busy && o.busy() ? ' rk-pick' : '');
    [box, ovs].forEach(function (n) { n.style.left = m[0] + 'px'; n.style.top = m[1] + 'px'; n.style.width = m[2] + 'px'; n.style.height = m[3] + 'px'; });
    ovs.setAttribute('viewBox', '0 0 ' + m[2] + ' ' + m[3]);
    if (!map) { curW = m[2]; o.mw = m[2]; map = new maplibregl.Map(mapOpts(cfg, box, o)); if (map.touchZoomRotate) map.touchZoomRotate.disableRotation(); if (map.keyboard) map.keyboard.disableRotation(); wire(); }
    else { map.resize(); if (m[2] !== curW) { curW = m[2]; var vv = camAt(cfg, animT); map.jumpTo({ center: [vv.lon, vv.lat], zoom: vv.zoom + zadj(curW) }); } }
    var zoomOn = (cfg.show || {}).zoom !== false && !fx, playOn = !!(o.embed && cfg.anim && cfg.anim.on); zb.style.display = zoomOn || playOn ? '' : 'none'; zb.style.right = '12px'; zb.style.top = (m[1] + 12) + 'px';
    zb.children[0].style.display = zb.children[1].style.display = zoomOn ? '' : 'none'; zb.children[2].style.display = playOn ? '' : 'none';
    draw(); if (!fx && window.parent !== window) try { window.parent.postMessage({ rtvOostKaart: 1, id: cfg.id, h: Math.ceil(fr.h) }, '*'); } catch (e) {}
    sr.innerHTML = (cfg.markers || []).length ? '<ul>' + cfg.markers.map(function (k) { return '<li>' + RK.esc(k.name || 'Locatie') + (k.desc ? ': ' + RK.esc(k.desc) : '') + '</li>'; }).join('') + '</ul>' : '';
  }
  function draw() { raf = 0; if (dead || !fr) return; var p = projOf(map, 0, 0); ovs.innerHTML = RK.overlay(cfg, fr.theme, p.X, p.Y, [0, 0, fr.map[2], fr.map[3]], { edit: o.edit, sel: o.sel, t: animT, live: true, lat: map.getCenter().lat }); ovs.setAttribute('class', 'rk-ovs' + (o.busy && o.busy() ? ' rk-busy' : '')); }
  function sched() { if (!raf) raf = requestAnimationFrame(draw); }
  function ll(e) { var r = box.getBoundingClientRect(), p = map.unproject([e.clientX - r.left, e.clientY - r.top]); return [+p.lng.toFixed(6), +p.lat.toFixed(6)]; }
  function hideTip() { tip.className = 'rk-tip'; pinned = null; }
  function showTip(t, e, pin) {
    var m = (cfg.markers || []).filter(function (x) { return x.id === t.getAttribute('data-m'); })[0]; if (!m) return;
    tip.innerHTML = '<b>' + RK.esc(m.name || 'Locatie') + '</b>' + (m.desc ? '<span class="d">' + RK.esc(m.desc) + '</span>' : '') + (m.url && /^https?:\/\//i.test(m.url) ? '<a href="' + RK.esc(m.url) + '" target="_blank" rel="noopener">Lees meer →</a>' : '');
    tip.className = 'rk-tip on' + (pin ? ' pin' : ''); var wr = w.getBoundingClientRect(), a = tip.offsetWidth, b = tip.offsetHeight, x = Math.max(6, Math.min(wr.width - a - 6, e.clientX - wr.left - a / 2)), y = e.clientY - wr.top - b - 16; if (y < 4) y = e.clientY - wr.top + 20; tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  function wire() {
  map.on('error', function (e) { if (window.__rkdebug) window.__rkdebug.push(String(e && e.error && (e.error.message || e.error.status) || e)); });
  map.on('move', sched);
  map.on('movestart', function (e) { if (e && e.originalEvent && o.embed && pl.playing()) pl.stop(); });
  map.on('moveend', function () { if (animT != null) return; var c = map.getCenter(); cfg.street = cfg.street || defaults(); cfg.street.view = { lon: +c.lng.toFixed(5), lat: +c.lat.toFixed(5), zoom: +(map.getZoom() - zadj(curW)).toFixed(2) }; zb.children[0].disabled = map.getZoom() >= 19; if (o.onView) o.onView(cfg.street.view); });
  map.on('click', function (e) { if (pinned) hideTip(); if (o.onPick) o.onPick([+e.lngLat.lng.toFixed(6), +e.lngLat.lat.toFixed(6)]); });
  }
  ovs.addEventListener('pointerdown', function (e) {
    var g = RK.grab(cfg, e.target, o.sel); if (!g) return; e.preventDefault();
    drag = { g: g, x: e.clientX, y: e.clientY, moved: false, t: e.target.closest('[data-m],[data-g],[data-h],[data-hm],[data-hr]') };
    var mv = function (ev) { if (Math.abs(ev.clientX - drag.x) + Math.abs(ev.clientY - drag.y) > 4) drag.moved = true; if (drag.moved && o.edit && g.set) { var p = ll(ev); g.set(p[0], p[1]); sched(); } };
    var up = function (ev) { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); var d = drag; drag = null; if (!d) return;
      if (d.moved && o.edit && g.set) { if (o.onMove) o.onMove(g); return; }
      var hq = d.t.getAttribute('data-h'); if (hq && o.onHandle && o.onHandle(hq.split(':')[0], +hq.split(':')[1]) === true) return;
      var mid = d.t.getAttribute('data-m'), gid = d.t.getAttribute('data-g') || (hq || d.t.getAttribute('data-hm') || d.t.getAttribute('data-hr') || '').split(':')[0];
      if (o.onPick && o.onPick(ll(ev), null, mid, gid) === true) return;
      if (mid && (cfg.show || {}).tooltip !== false) { if (pinned === mid) hideTip(); else { showTip(d.t, ev, true); pinned = mid; } } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
  ovs.addEventListener('pointermove', function (e) { if (drag || pinned || e.pointerType === 'touch' || (cfg.show || {}).tooltip === false) return; var t = e.target.closest && e.target.closest('[data-m]'); if (t) showTip(t, e); else hideTip(); });
  ovs.addEventListener('pointerleave', function () { if (!pinned) hideTip(); });
  ovs.addEventListener('wheel', function (e) { if (o.embed) return; e.preventDefault(); map.zoomTo(map.getZoom() - e.deltaY / 300, { duration: 0 }); }, { passive: false });
  zb.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var z = b.getAttribute('data-z'); if (z === 'play') pl.play(); else { if (pl.playing()) pl.stop(); z === 'in' ? map.zoomIn() : map.zoomOut(); } });
  var ro = null; if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (!o.fixed) layout(); }); ro.observe(el); } else window.addEventListener('resize', layout);
  layout(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  if (o.embed && cfg.anim && cfg.anim.on && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { if (window.IntersectionObserver) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); map.once('idle', function () { pl.play(); }); map.triggerRepaint(); } }, { threshold: 0.35 }); io.observe(el); } else pl.play(); }
  return {
    get map() { return map; }, kind: 'street',
    update: function (c, opt) { cfg = c; if (opt) for (var k in opt) o[k] = opt[k]; var nk = styleKey(cfg); if (nk !== key) { key = nk; map.setStyle(style(cfg)); }
      var v = camAt(cfg, animT), cc = map.getCenter(); if (Math.abs(cc.lng - v.lon) > 1e-4 || Math.abs(cc.lat - v.lat) > 1e-4 || Math.abs(map.getZoom() - zadj(curW) - v.zoom) > 0.02) map.jumpTo({ center: [v.lon, v.lat], zoom: v.zoom + zadj(curW) });
      hideTip(); layout(); },
    flyTo: function (lon, lat, zoom) { map.flyTo({ center: [lon, lat], zoom: zoom || map.getZoom(), duration: 900 }); },
    fit: function (pts) { if (!pts || !pts.length) return; var b = new maplibregl.LngLatBounds(pts[0], pts[0]); pts.forEach(function (p) { b.extend(p); }); map.fitBounds(b, { padding: 60, maxZoom: 16, duration: 700 }); },
    contains: function (lon, lat) { return map.getBounds().contains([lon, lat]); },
    resetView: function () {}, setTime: setTime, last: function () { return fr; },
    destroy: function () { dead = true; pl.stop = function () {}; if (ro) ro.disconnect(); try { map.remove(); } catch (e) {} el.innerHTML = ''; }
  };
}

/* ---------- beeld: één SVG met de kaart als ingebed beeld ---------- */
function snapshot(cfg, W, H, o) {
  o = o || {}; css();
  var fr = RK.compose(cfg, { focus: [] }, W, H, { slot: true, logo: o.logo }), m = fr.map, div = document.createElement('div');
  div.style.cssText = 'position:fixed;left:-99999px;top:0;width:' + m[2] + 'px;height:' + m[3] + 'px'; document.body.appendChild(div);
  var map = new maplibregl.Map(mapOpts(cfg, div, { snap: true, px: o.px || 2, mw: m[2] }));
  return new Promise(function (ok, no) {
    var done = false, to = setTimeout(function () { finish(); }, 25000);
    function finish() {
      if (done) return; done = true; clearTimeout(to);
      try { var url = map.getCanvas().toDataURL('image/png'), svg = RK.compose(cfg, { focus: [] }, W, H, { slot: true, slotImg: url, px: o.px || 2, logo: o.logo, fontsCss: o.fontsCss, proj: function (r) { return projOf(map, r[0], r[1]); } }).svg; map.remove(); div.remove(); ok(svg); }
      catch (e) { try { map.remove(); } catch (er) {} div.remove(); no(e); }
    }
    map.once('idle', function () { setTimeout(finish, 150); }); map.on('error', function () {});
  });
}
/* ---------- video: levert per tijdstip één beeld op een canvas ---------- */
function frames(cfg, W, H, o) {
  o = o || {}; css(); var px = o.px || 2, fr = RK.compose(cfg, { focus: [] }, W, H, { slot: true, logo: o.logo }), m = fr.map, div = document.createElement('div'), lastKey = null;
  div.style.cssText = 'position:fixed;left:-99999px;top:0;width:' + m[2] + 'px;height:' + m[3] + 'px'; document.body.appendChild(div);
  var c0 = camAt(cfg, 0), opt = mapOpts(cfg, div, { snap: true, px: px, mw: m[2] }); opt.center = [c0.lon, c0.lat]; opt.zoom = c0.zoom + zadj(m[2]);
  var map = new maplibregl.Map(opt); map.on('error', function () {});
  return idle(map).then(function () { return {
    draw: function (ctx, t) {
      var c = camAt(cfg, t), key = c.lon.toFixed(6) + ',' + c.lat.toFixed(6) + ',' + c.zoom.toFixed(4), wait = Promise.resolve();
      if (key !== lastKey) { lastKey = key; map.jumpTo({ center: [c.lon, c.lat], zoom: c.zoom + zadj(m[2]) }); wait = idle(map); }
      return wait.then(function () {
        if (fr.theme.clear) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); if (o.key || !fr.theme.clear) { ctx.fillStyle = o.key || fr.theme.bg; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); } ctx.drawImage(map.getCanvas(), Math.round(m[0] * px), Math.round(m[1] * px), Math.round(m[2] * px), Math.round(m[3] * px));
        return RK.svgImage(RK.compose(cfg, { focus: [] }, W, H, { slot: true, px: px, solid: !!o.key, logo: o.logo, fontsCss: o.fontsCss, t: t, proj: function (r) { return projOf(map, r[0], r[1]); } }).svg);
      }).then(function (img) { ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height); });
    },
    dispose: function () { try { map.remove(); } catch (e) {} div.remove(); }
  }; });
}
RK.street = { frames: frames, camAt: camAt, CONF: CONF, LAYERS: LAYERS, load: load, available: available, defaults: defaults, style: style, mount: mount, snapshot: snapshot };
})();
