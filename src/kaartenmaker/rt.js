/* RTV Oost Kaartenmaker — runtime. Tekent een kaart (SVG) uit een config + geodata.
   Wordt gebruikt door de bouwer én door elke geëxporteerde interactieve kaart. */
(function () {
'use strict';
var P = { blauw: '#1361FF', donker: '#131720', licht: '#E7EEF9', paars: '#8F00FF', rood: '#FF4242', oranje: '#FF6813', geel: '#FFAF16', groen: '#ABBF3D', creme: '#F5F0E8', wit: '#FFFFFF', blauw10: '#E7EEF9', paars10: '#F3E6FF', rood10: '#FFECEC', oranje10: '#FFF0E7', geel10: '#FFF7E7', groen10: '#F7F9E8' };
var THEMES = {
  wit:    { label: 'Wit', bg: '#FFFFFF', ink: '#131720', mute: '#566074', tBlue: 1, ctx: '#EDF1F7', ctxLine: '#C3CDE0', area: '#C9DAFF', line: '#FFFFFF', edge: '#7FA0EA', nodata: '#E1E5EC', inset: '#B7C7E8', accent: '#1361FF', river: '#5B91FF', road: '#9AA8C4', aRoad: '#7F9AD8', logo: 'blue', ramp: 'blauw', sym: 'blauw', st: { land: '#F5F7FB', built: '#ECF0F7', wood: '#D9E3B6', grass: '#E8EED2', water: '#B5CFFF', bldg: '#DCE2EC', road: '#FFFFFF', rcase: '#C9D1DF', major: '#FFFFFF', mcase: '#AEB8CB', mway: '#FFE1A3', wcase: '#DDA534', rail: '#8892A6', path: '#B7C0D1', label: '#4A5368', place: '#131720', halo: '#FFFFFF', border: '#8F00FF' } },
  licht:  { label: 'Lichtblauw', bg: '#E7EEF9', ink: '#131720', mute: '#4D586E', tBlue: 1, ctx: '#D3DFF3', ctxLine: '#B1C2E2', area: '#FFFFFF', line: '#C5D2EA', edge: '#8EA6D6', nodata: '#F0F2F6', inset: '#B1C2E2', accent: '#1361FF', river: '#5B91FF', road: '#93A3C4', aRoad: '#A9B7D3', logo: 'blue', ramp: 'blauw', sym: 'blauw', st: { land: '#E7EEF9', built: '#DEE7F5', wood: '#CBD8AE', grass: '#DAE4C8', water: '#A4C3FF', bldg: '#CBD6EA', road: '#FFFFFF', rcase: '#B9C7DF', major: '#FFFFFF', mcase: '#9FAFCB', mway: '#FFDD99', wcase: '#D99F2B', rail: '#7D889E', path: '#A9B5CB', label: '#465068', place: '#131720', halo: '#F3F7FD', border: '#8F00FF' } },
  blauw:  { label: 'Oost Blauw', bg: '#1361FF', ink: '#FFFFFF', mute: '#D9E5FF', ctx: '#2A70FF', ctxLine: '#4C87FF', area: '#FFFFFF', line: '#C9D6EE', cLine: '#FFFFFF', nodata: '#D3DAE7', inset: '#6F9EFF', accent: '#FFAF16', river: '#0F55E8', road: '#5F93FF', aRiver: '#5B91FF', aRoad: '#A9B7D3', areaDef: 'wit', areas: { wit: { area: '#FFFFFF', line: '#C9D6EE' }, licht: { area: '#E7EEF9', line: '#FFFFFF', aRoad: '#9FB0D2' } }, logo: 'white', ramp: 'oostgeel', sym: 'oranje', st: { land: '#E7EEF9', built: '#DEE7F5', wood: '#CBD8AE', grass: '#DAE4C8', water: '#A4C3FF', bldg: '#CBD6EA', road: '#FFFFFF', rcase: '#B9C7DF', major: '#FFFFFF', mcase: '#9FAFCB', mway: '#FFDD99', wcase: '#D99F2B', rail: '#7D889E', path: '#A9B5CB', label: '#465068', place: '#131720', halo: '#F3F7FD', border: '#8F00FF' } },
  donker: { label: 'Donkerblauw', mDark: true, bg: '#131720', ink: '#FFFFFF', mute: '#AEB7C9', ctx: '#1D2535', ctxLine: '#313D57', area: '#E7EEF9', line: '#FFFFFF', cLine: '#FFFFFF', nodata: '#D3DAE7', inset: '#3D4A68', accent: '#1361FF', river: '#27488F', road: '#3B4864', aRiver: '#5B91FF', aRoad: '#9FB0D2', areaDef: 'licht', areas: { licht: { area: '#E7EEF9', line: '#FFFFFF', aRoad: '#9FB0D2' }, wit: { area: '#FFFFFF', line: '#C9D6EE', aRoad: '#A9B7D3' } }, logo: 'white', ramp: 'oostgeel', sym: 'blauw', st: { land: '#131720', built: '#171C28', wood: '#1B271F', grass: '#18211F', water: '#0C2A69', bldg: '#252E42', road: '#3A455E', rcase: '#0D1017', major: '#4E5C7B', mcase: '#0D1017', mway: '#8A6A1E', wcase: '#0D1017', rail: '#5E6A85', path: '#2C364B', label: '#B9C3D6', place: '#FFFFFF', halo: '#131720', border: '#FFAF16' } },
  /* geen achtergrond: bg is alleen de aanname voor het contrast, er wordt niets getekend. De letters kiest de redacteur (cfg.letters) */
  transp: { label: 'Transparant', clear: 1, nodata: '#D3DAE7', cLine: '#FFFFFF' }
};
THEMES.transp.lets = {
  donker: { bg: '#FFFFFF', ctx: '#FFFFFF', ink: '#131720', mute: '#4D586E', tBlue: 1, ctxLine: '#5E6E8F', ctxOp: 0.5, ctxSolid: '#A9B4C9', inset: '#B7C7E8', accent: '#1361FF', river: '#5B91FF', road: '#8794AE', logo: 'blue', ramp: 'blauw', sym: 'blauw', st: THEMES.wit.st },
  wit: { mDark: true, tBlue: 0, bg: '#131720', ctx: '#131720', ink: '#FFFFFF', mute: '#E7EEF9', ctxLine: '#FFFFFF', ctxOp: 0.5, ctxSolid: '#C9D3E6', inset: '#C3D2F0', accent: '#FFAF16', river: '#A9C6FF', road: '#C9D3E6', logo: 'white', ramp: 'oostgeel', sym: 'oranje', st: THEMES.donker.st }
};
Object.assign(THEMES.transp, THEMES.transp.lets.donker);
var RAMPS = {
  blauw:    { label: 'Blauw', s: ['#D6E3FC', '#1361FF', '#0A2C7C'] },
  oostgeel: { label: 'Crème – geel – oranje', s: ['#F5F0E8', '#FFAF16', '#FF6813'] },
  warm:     { label: 'Geel – oranje – rood', s: ['#FFF1CF', '#FFAF16', '#FF6813', '#E02B2B'] },
  paars:    { label: 'Paars', s: ['#EBD6FF', '#8F00FF', '#4A0085'] },
  oranje:   { label: 'Oranje', s: ['#FFE3D1', '#FF6813', '#A33A00'] },
  groen:    { label: 'Groen', s: ['#EEF2D6', '#ABBF3D', '#5F6C17'] },
  rood:     { label: 'Rood', s: ['#FFDCDC', '#FF4242', '#A31B1B'] },
  ob:       { label: 'Oranje ↔ blauw', s: ['#FF6813', '#F5F0E8', '#1361FF'], div: 1 },
  rb:       { label: 'Rood ↔ blauw', s: ['#FF4242', '#F5F0E8', '#1361FF'], div: 1 },
  pg:       { label: 'Paars ↔ geel', s: ['#8F00FF', '#F5F0E8', '#FFAF16'], div: 1 }
};
/* thema van deze kaart. Bij Oost Blauw en Donkerblauw is de omgeving donker en het gebied licht: wit of lichtblauw (cfg.area) */
function themeOf(cfg) {
  var T = THEMES[cfg.theme] || THEMES.wit;
  if (T.clear) {
    var l = cfg.letters === 'wit' ? 'wit' : 'donker', a = P[cfg.area] || '#FFFFFF', ck = l + a, lt = lum(a) > 0.55; T._v = T._v || {};
    return T._v[ck] || (T._v[ck] = Object.assign({}, T, T.lets[l], { area: a, line: lum(a) > 0.9 ? '#C9D6EE' : '#FFFFFF', aRoad: lt ? '#8E9CBB' : '#D6E3FC', aRiver: lt ? '#5B91FF' : '#D6E3FC', _v: null, _s: null, _st: null }));
  }
  if (!T.areas) return T;
  var k = T.areas[cfg.area] ? cfg.area : T.areaDef; T._v = T._v || {};
  return T._v[k] || (T._v[k] = Object.assign({}, T, T.areas[k], { areaKey: k, _v: null, _s: null, _st: null }));
}
/* kleuren voor alles wat op een vlak met kleur c staat: tekst, uitsparing en rand passen zich aan de ondergrond aan */
function surface(T, c) {
  var S = T._s || (T._s = {}); c = c.toUpperCase(); if (S[c]) return S[c]; var lt = lum(c) > 0.55;
  /* op een doorzichtige plek: geen uitsparing om de letters, wel een witte rand om markers. hbg is de rand voor een label dat over het gebied doorloopt */
  if (T.clear && c === T.bg) return (S[c] = Object.assign({}, T, { bg: 'none', hbg: T.bg, ring: '#FFFFFF', _v: null, _s: null, _st: null }));
  return (S[c] = Object.assign({}, T, { bg: c, clear: 0, fr: T.clear ? null : T.bg, ink: lt ? P.donker : '#FFFFFF', mute: lt ? '#566074' : '#D3DDF0', ring: lt ? '#FFFFFF' : c, _v: null, _s: null, _st: null }));
}
function streetSurface(T) { return T._st || (T._st = Object.assign({}, T, { bg: T.st.halo, clear: 0, ink: T.st.place, mute: T.st.label, _v: null, _s: null, _st: null })); }
function inPolys(polys, x, y) {
  for (var p = 0; p < polys.length; p++) {
    var ins = false, rings = polys[p];
    for (var r = 0; r < rings.length; r++) { var a = rings[r], n = a.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var yi = a[i + 1], yj = a[j + 1]; if ((yi > y) !== (yj > y) && x < (a[j] - a[i]) * (y - yi) / (yj - yi) + a[i]) ins = !ins; } }
    if (ins) return true;
  }
  return false;
}
var CATS = ['blauw', 'oranje', 'paars', 'geel', 'groen', 'rood'];
var UID = 0, mctx = null;
/*ICONS*/
var ICON_GROUPS = ["Nieuws en incidenten", "Wegen en verkeer", "Gebouwen en voorzieningen", "Natuur en dieren", "Water", "Landbouw", "Weer", "Sport", "Energie en milieu", "Mensen en samenleving", "Algemeen"];
/* symbolenset: lijnpictogrammen op een raster van 24 × 24. g = groepen, k = zoekwoorden, r = draaibaar */
var ICONS = {
  brand: {"l": "Brand", "g": [0], "k": "vuur brandweer rook natuurbrand", "d": "M12 3c1 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2 1-3.2 2-4.2 0 2 1 3 2.2 3 .3-3-1-5 .3-8.3z"},
  ongeluk: {"l": "Ongeluk", "g": [0, 1], "k": "aanrijding verkeer auto", "d": "M4.5 15.5v-3.2l2-4.3h11l2 4.3v3.2zM5 12.3h14M7.5 15.5v2M16.5 15.5v2"},
  politie: {"l": "Politie", "g": [0], "k": "agent misdrijf inval aanhouding", "d": "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"},
  hulp: {"l": "Hulpdiensten", "g": [0], "k": "ambulance ehbo eerste hulp kruis", "d": "M12 5v14M5 12h14"},
  sirene: {"l": "Alarm of sirene", "g": [0], "k": "zwaailicht 112 noodgeval", "d": "M7 17v-4.5a5 5 0 0 1 10 0V17M5 17h14v3.5H5zM12 4.5v-2M5.8 7L4.3 5.5M18.2 7l1.5-1.5"},
  explosie: {"l": "Explosie", "g": [0], "k": "knal vuurwerk aanslag plofkraak", "d": "M12 3L13.84 7.57L18.36 5.64L16.43 10.16L21 12L16.43 13.84L18.36 18.36L13.84 16.43L12 21L10.16 16.43L5.64 18.36L7.57 13.84L3 12L7.57 10.16L5.64 5.64L10.16 7.57z"},
  let: {"l": "Let op of gevaar", "g": [0, 1], "k": "waarschuwing gevaar bord code geel oranje rood", "d": "M12 4l9 16H3zM12 10v4.5M12 17.2v.3"},
  incident: {"l": "Incident", "g": [0], "k": "plaats delict schietpartij steekpartij doelwit", "d": "M5.5 12a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"},
  onderzoek: {"l": "Onderzoek of zoekactie", "g": [0], "k": "zoeken vermist vondst recherche", "d": "M4.5 10.5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M15 15l5.5 5.5"},
  rechtszaak: {"l": "Rechtszaak", "g": [0], "k": "rechtbank rechter justitie vonnis", "d": "M12 4v16M7.5 20h9M5 7.5h14M5 7.5L2.6 13.5a2.4 2.4 0 0 0 4.8 0zM19 7.5l-2.4 6a2.4 2.4 0 0 0 4.8 0z"},
  protest: {"l": "Protest", "g": [0, 9], "k": "demonstratie actie megafoon staking", "d": "M4 10v4h3l7 4V6l-7 4zM17 9.5a3.5 3.5 0 0 1 0 5M8.5 14v4.5"},
  stoffen: {"l": "Gevaarlijke stoffen of lab", "g": [0, 8], "k": "drugslab gif lozing chemisch asbest pfas", "d": "M9.5 3.5h5M10.5 3.5V9l-5 9.3a1.5 1.5 0 0 0 1.3 2.2h10.4a1.5 1.5 0 0 0 1.3-2.2L13.5 9V3.5M8 15h8"},
  auto: {"l": "Auto of verkeer", "g": [1], "k": "weg rijden", "d": "M3.5 15.5V13l1.8-.7 2-3.8h7.4l3 3.8 2.8.7v2.5h-1.6M3.5 15.5h1.6M9.2 15.5h5.6M5.1 15.8a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0M15.1 15.8a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0"},
  file: {"l": "File", "g": [1], "k": "verkeersdrukte vertraging spits", "d": "M3.5 19.5v-3.2l1.3-3.3h7.4l1.3 3.3v3.2zM3.5 16.3h10M5 19.5V21M12 19.5V21M10.2 9.3l.9-2.3h7.3L19.7 10.3V13.5H16M20 10.3h-6M18.5 13.5V15"},
  botsing: {"l": "Botsing", "g": [1, 0], "k": "aanrijding ongeluk crash", "d": "M2.5 17v-2.2l1.4-.5 1.6-3h5l2.3 3 1.7.5V17h-.8M2.5 17h1M7 17h3.4M17 9.5l2.3-3M18 13l3.5-1M17.5 16.5l3 1.5M3.7 17.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M10.5 17.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0"},
  werk: {"l": "Wegwerkzaamheden", "g": [1, 0], "k": "wegwerk pion onderhoud", "d": "M10 5h4l4 13H6zM8.3 12h7.4M4.5 19h15"},
  afzetting: {"l": "Wegafzetting", "g": [1], "k": "hek afgezet afsluiting", "d": "M3 7.5h18v5H3zM6.5 12.5V20M17.5 12.5V20M4.5 20h4M15.5 20h4M8 7.5l-3 5M13 7.5l-3 5M18 7.5l-3 5"},
  omleiding: {"l": "Omleiding", "g": [1], "k": "omrijden route", "d": "M5 20v-7a4 4 0 0 1 4-4h10M15 5l4 4-4 4"},
  afsluiting: {"l": "Afgesloten", "g": [1, 0], "k": "afsluiting dicht verboden in te rijden", "d": "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM7.5 12h9"},
  verbod: {"l": "Verbodsbord", "g": [1, 10], "k": "verboden niet toegestaan", "d": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M6 6l12 12"},
  stop: {"l": "Stopbord", "g": [1], "k": "stoppen voorrang", "d": "M20.59 15.56L15.56 20.59L8.44 20.59L3.41 15.56L3.41 8.44L8.44 3.41L15.56 3.41L20.59 8.44zM7.2 12h1.3M10 12h1.3M12.8 12h1.3M15.5 12h1.3"},
  gladheid: {"l": "Gladheid", "g": [1, 6], "k": "ijzel glad slipgevaar", "d": "M6.5 12V9.7l1.3-3.2h8.4l1.3 3.2V12zM6.5 9.7h11M8.5 14.5c-1.8 1.5 1.8 3.5 0 5.5M15.5 14.5c-1.8 1.5 1.8 3.5 0 5.5"},
  strooiwagen: {"l": "Strooiwagen", "g": [1, 6], "k": "strooien zout gladheidsbestrijding", "d": "M5.5 16.8V8H14v8.8M14 11h3.3l2.7 3v2.8h-1.1M5.5 16.8h.8M10.1 16.8h5M2.8 14.5v.2M1.8 17.5v.2M3.2 20v.2M6.3 16.9a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0M15.1 16.9a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0"},
  vrachtwagen: {"l": "Vrachtwagen", "g": [1], "k": "transport truck logistiek", "d": "M2.5 16.8V7.5H13v9.3M13 10.5h4l3.5 3.5v2.8h-2.1M2.5 16.8h1.2M7.5 16.8h7.1M3.7 16.9a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0M14.6 16.9a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0"},
  snelweg: {"l": "Weg of snelweg", "g": [1], "k": "rijksweg provinciale weg a1 a28 n35", "d": "M6.5 21l3-18M17.5 21l-3-18M12 4.5V7M12 10v3M12 16v3.5"},
  verkeerslicht: {"l": "Verkeerslicht", "g": [1], "k": "stoplicht kruispunt", "d": "M9 3h6a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 18v3M9.5 21h5M10.8 6.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M10.8 10.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M10.8 14.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0"},
  trein: {"l": "Trein", "g": [1], "k": "spoor station ns", "d": "M7.5 4h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5.5 11h13M9 17l-1.5 3M15 17l1.5 3M9 14v.2M15 14v.2"},
  bus: {"l": "Bus", "g": [1], "k": "openbaar vervoer ov halte", "d": "M3 17V6.5h14.5L21 11v6h-2.4M3 17h1.4M8.6 17h5.8M3 11h18M8 6.5V11M13 6.5V11M4.6 17a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0M14.6 17a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0"},
  fiets: {"l": "Fiets of wielrennen", "g": [1, 7], "k": "fietspad fietsroute", "d": "M2.4 15.5a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0M14.4 15.5a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0M6 15.5l4-7h5.5l2.5 7M10 8.5l2.8 7H6M15.5 8.5l-2.7 7M9 6h2.6M10.3 6L10 8.5M15.5 8.5l-.8-2.5h2"},
  wandelen: {"l": "Wandelen", "g": [1, 7], "k": "voetganger wandelroute lopen", "d": "M10.8 4.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0M12 8.2l-1.2 5 3 3.3.7 4.5M10.8 13.2L9 16.8l-2 3.7M12 8.2l-3.2 1.8-.8 3.2M12.3 8.4l2.5 2.8 2.8.6"},
  vliegtuig: {"l": "Vliegtuig", "g": [1], "k": "vliegveld luchthaven lelystad twente airport", "d": "M12 3c.8 0 1.4 1 1.4 2.5V9l7.1 4.4v2l-7.1-2.2V18l2.1 1.6V21L12 20.1 8.5 21v-1.4l2.1-1.6v-4.8l-7.1 2.2v-2L10.6 9V5.5C10.6 4 11.2 3 12 3z"},
  boot: {"l": "Boot of veer", "g": [1, 4], "k": "schip haven pont scheepvaart", "d": "M3.5 13.5h17L18 19H6zM7 13.5v-5h10v5M12 8.5V5"},
  parkeren: {"l": "Parkeren", "g": [1], "k": "parkeerplaats garage p", "d": "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9.5 17V8H13a2.8 2.8 0 0 1 0 5.6H9.5"},
  tanken: {"l": "Tankstation of laadpaal", "g": [1], "k": "benzine brandstof laden", "d": "M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20M3.5 20h12M7.5 7.5h4V11h-4zM14 12h1.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 0 3 0V9l-2.5-2.5"},
  brug: {"l": "Brug", "g": [1, 4], "k": "viaduct sluis oversteek", "d": "M2.5 8.5h19M4.5 8.5V18M19.5 8.5V18M7 18a5 5 0 0 1 10 0M2.5 18H7M17 18h4.5"},
  wegwijzer: {"l": "Wegwijzer of route", "g": [1], "k": "richting bord", "d": "M12 3v18M12 5h6l2 2-2 2h-6zM12 11.5H6l-2 2 2 2h6z"},
  huis: {"l": "Woning", "g": [2], "k": "huis woonhuis wonen", "d": "M4 11.5l8-7 8 7M6 10.5V19h12v-8.5M10 19v-5h4v5"},
  gebouw: {"l": "Gebouw of flat", "g": [2], "k": "kantoor appartement toren", "d": "M6 21V4h12v17M4 21h16M9.5 8h1M13.5 8h1M9.5 12h1M13.5 12h1M10.5 21v-4h3v4"},
  bouw: {"l": "Bouw of nieuwbouw", "g": [2], "k": "woningbouw bouwplaats kraan project", "d": "M7 21V4M4.5 21h5M7 4h13M7 4L4 7M7 8l5-4M17 4v6M15.5 10h3v3h-3z"},
  gemeente: {"l": "Gemeente of overheid", "g": [2, 9], "k": "gemeentehuis provinciehuis stadhuis bestuur", "d": "M3.5 9.5L12 4l8.5 5.5zM5.5 9.5V18M9.8 9.5V18M14.2 9.5V18M18.5 9.5V18M3.5 18h17M3 21h18"},
  school: {"l": "School of onderwijs", "g": [2], "k": "universiteit hogeschool opleiding", "d": "M3 10l9-5 9 5-9 5zM7 12.3V17c2.5 2 7.5 2 10 0v-4.7"},
  ziekenhuis: {"l": "Ziekenhuis", "g": [2], "k": "huisarts kliniek medisch", "d": "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 8v8M15 8v8M9 12h6"},
  zorg: {"l": "Zorg", "g": [2, 9], "k": "hart verpleeghuis welzijn", "d": "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"},
  opvang: {"l": "Opvang of hotel", "g": [2, 9], "k": "azc asielzoekers bed overnachten", "d": "M3 19V6M3 15.5h18V19M21 15.5v-3a2.5 2.5 0 0 0-2.5-2.5H11v5.5M5.2 11.6a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0"},
  kerk: {"l": "Kerk of gebedshuis", "g": [2], "k": "moskee geloof", "d": "M12 2.5v5M10 4.5h4M7 21v-9.5l5-4 5 4V21M4.5 21h15M10.5 21v-4a1.5 1.5 0 0 1 3 0v4"},
  winkel: {"l": "Winkel", "g": [2], "k": "supermarkt winkelcentrum boodschappen", "d": "M5.5 8h13l1 12.5h-15zM9 8V6.5a3 3 0 0 1 6 0V8"},
  markt: {"l": "Markt of kraam", "g": [2, 9], "k": "weekmarkt braderie", "d": "M3 9l1.5-5h15L21 9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12.5V20h14v-7.5M10 20v-4.5h4V20"},
  horeca: {"l": "Horeca", "g": [2], "k": "restaurant cafe eten", "d": "M6 3v5a2.5 2.5 0 0 0 5 0V3M8.5 3v18M16 21V3c2.5 1.5 3.5 4.5 3.5 8.5H16"},
  bedrijf: {"l": "Bedrijf of fabriek", "g": [2, 8], "k": "industrie bedrijventerrein uitstoot", "d": "M3 20.5v-10L8.5 14v-3.5L14 14V5h5v15.5zM3 20.5h18"},
  monument: {"l": "Monument of kasteel", "g": [2], "k": "erfgoed toren historisch", "d": "M4 21V6h3v3h3.5V6h3v3H17V6h3v15zM10 21v-4.5a2 2 0 0 1 4 0V21"},
  cultuur: {"l": "Cultuur of bibliotheek", "g": [2, 9], "k": "boek museum theater", "d": "M4 5.5c2.5-1 5.5-1 8 .5v13c-2.5-1.5-5.5-1.5-8-.5zM20 5.5c-2.5-1-5.5-1-8 .5v13c2.5-1.5 5.5-1.5 8-.5z"},
  zendmast: {"l": "Zendmast of telecom", "g": [2], "k": "5g antenne bereik", "d": "M12 21V10M8.5 21L12 10l3.5 11M10 16.5h4M8.3 4.5a5 5 0 0 0 0 7M15.7 4.5a5 5 0 0 1 0 7M11.1 8a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0"},
  natuur: {"l": "Natuur", "g": [3], "k": "boom natuurgebied den", "d": "M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3"},
  bos: {"l": "Bos", "g": [3], "k": "bossen bomen staatsbosbeheer", "d": "M8 3l4.2 6h-2l3.3 5H2.5l3.3-5h-2zM8 14v4M17 8.5l2.8 4h-1.3l2 3h-7l2-3h-1.3zM17 15.5V18M3 21h18"},
  boom: {"l": "Park of groen", "g": [3], "k": "boom plantsoen kap", "d": "M12 15v6M12 12.5l2.3-2.3M9 21h6M6.5 9.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0"},
  heuvel: {"l": "Heuvel of uitzicht", "g": [3], "k": "berg heuvelrug", "d": "M2.5 19L9 8.5l4 6 2.5-3.5 6 8z"},
  wolf: {"l": "Wolf", "g": [3], "k": "wolven roofdier", "d": "M4.5 3.5L8 8h8l3.5-4.5V12L16 17.5l-4 3-4-3L4.5 12zM9.5 12v.3M14.5 12v.3M10.8 16.5h2.4"},
  ree: {"l": "Ree of hert", "g": [3], "k": "reeen wild", "d": "M8 13.5h8V16c0 3-1.6 5.5-4 5.5S8 19 8 16zM8 14l-3.5-2 .5 3.5M16 14l3.5-2-.5 3.5M10 13.5C9.5 10 7.5 9 7 4M9 9L6 8M14 13.5c.5-3.5 2.5-4.5 3-9.5M15 9l3-1"},
  das: {"l": "Das", "g": [3], "k": "dassen burcht", "d": "M5 6.5l2-2.5 2.5 2h5l2.5-2 2 2.5v5L12 20.5 5 11.5zM9.5 6.5v5l2.5 6M14.5 6.5v5l-2.5 6M12 18.3v.3"},
  otter: {"l": "Otter of bever", "g": [3, 4], "k": "otters bevers", "d": "M6.8 10a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0M7.6 6.8a1.6 1.6 0 0 1 1.8-1.6M16.4 6.8a1.6 1.6 0 0 0-1.8-1.6M10 9v.2M14 9v.2M11 11.5h2l-1 1.3zM8.5 12.5l-3-.3M8.5 13.8l-2.7 1M15.5 12.5l3-.3M15.5 13.8l2.7 1M3 19.5c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"},
  korhoen: {"l": "Korhoen", "g": [3], "k": "korhoenders vogel sallandse heuvelrug", "d": "M5.5 8H3.5M9.3 9.5c3 .5 5.5 2.5 7.2 5.5M6 10.5c-.8 1.5-1 3-.5 4.5.8 2.5 3 4 6 4 2.5 0 4.3-1 5-3.5M10.5 19v3M13.5 18.8V22M16.5 15c2.2-2 3-5 2-8.5M17.5 15.5c3-1.5 4.5-4 4-7.5M5.6 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"},
  vogel: {"l": "Vogel", "g": [3], "k": "weidevogel grutto roofvogel", "d": "M2.5 9c3.5-2.5 7-1.5 9.5 3.5C14.5 7.5 18 6.5 21.5 9M12 12.5l-1.5 4.5L12 16l1.5 1z"},
  dier: {"l": "Dier of huisdier", "g": [3], "k": "hond kat poot", "d": "M12 12.5c-2.6 0-4.6 2-4.6 4.2 0 1.5 1.1 2.3 2.3 2.3.9 0 1.4-.5 2.3-.5s1.4.5 2.3.5c1.2 0 2.3-.8 2.3-2.3 0-2.2-2-4.2-4.6-4.2zM5 10.6a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0M8.3 7.2a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0M12.9 7.2a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0M16.4 10.6a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0"},
  mug: {"l": "Mug of insect", "g": [3], "k": "muggen steekmug insecten", "d": "M12 8.5V18M12 5.5V3M12 11C9 8 6 8 4.5 10c1.5 2.5 4.5 3 7.5 1zM12 11c3-3 6-3 7.5-1-1.5 2.5-4.5 3-7.5 1zM12 13.5l-4 2.5-1 4M12 13.5l4 2.5 1 4M12 16l-2 5M12 16l2 5M10.5 7a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0"},
  teek: {"l": "Teek", "g": [3], "k": "teken lyme", "d": "M7.4 13.8a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0M10.6 7.8a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0M8 11.8L5 9.8M7.5 13.8H4M8 15.8l-3 2M9.2 17.6l-2 3M16 11.8l3-2M16.5 13.8H20M16 15.8l3 2M14.8 17.6l2 3"},
  water: {"l": "Water", "g": [4], "k": "druppel drinkwater lek", "d": "M12 3.5c3 4 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.5 6-10.5z"},
  golven: {"l": "Rivier of hoogwater", "g": [4], "k": "overstroming ijssel vecht waterstand", "d": "M3 8c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 13c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"},
  droogte: {"l": "Droogte", "g": [4, 6], "k": "watertekort sproeiverbod", "d": "M4.5 4.5l15 15M12 3.5c3 4 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.5 6-10.5z"},
  dijk: {"l": "Dijk of waterkering", "g": [4], "k": "waterschap dijkversterking", "d": "M2 20.5h20M8.5 20.5l4-9H15l5 9M2 14.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0M2 17.5c1.2-.8 2.4-.8 3.6 0"},
  algen: {"l": "Algen of blauwalg", "g": [4, 3], "k": "blauwalg waterplanten zwemverbod", "d": "M3 5.5c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M7 21c0-3 2-3 2-6s-2-3-2-5M12 21c0-3 2-3 2-6s-2-3-2-5M17 21c0-3 2-3 2-6s-2-3-2-5"},
  vis: {"l": "Vis of vissen", "g": [4, 3, 7], "k": "visstand hengelsport", "d": "M3 12c3-4.5 9-5.5 13.5-1.5L21 7v10l-4.5-3.5C12 17.5 6 16.5 3 12zM7.5 11.3v.2"},
  zwemmen: {"l": "Zwemmen of zwemwater", "g": [4, 7], "k": "zwembad recreatieplas", "d": "M3 13.5l5.5-3.5 3.5 3 3-2.5M3 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M14.6 7a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0"},
  boerderij: {"l": "Boerderij", "g": [5, 2], "k": "boer veehouderij silo", "d": "M3 21v-9l5-4 5 4v9M14 21V8a2.5 2.5 0 0 1 5 0v13M2 21h20M6.5 21v-4.5h3V21"},
  stal: {"l": "Stal", "g": [5], "k": "stallen megastal veestal", "d": "M2.5 20v-9L12 5l9.5 6v9M2 20h20M9 20v-5.5h6V20M12 9v.2"},
  stikstof: {"l": "Stikstof", "g": [5, 8], "k": "ammoniak uitstoot natura 2000 pas", "d": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M9 16V8l6 8V8"},
  tractor: {"l": "Tractor", "g": [5], "k": "trekker boerenprotest loonwerk", "d": "M3.5 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M15.5 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M5 12.3V6h6.5l1.5 5.5h5a2 2 0 0 1 2 2V15M11.5 16.5h4M16 11.5V8"},
  landbouw: {"l": "Graan of akkerbouw", "g": [5], "k": "akker oogst tarwe mais", "d": "M12 21V10M12 6V3.5M12 10c-2.6 0-4-1.4-4-4 2.6 0 4 1.4 4 4zM12 10c2.6 0 4-1.4 4-4-2.6 0-4 1.4-4 4zM12 15c-2.6 0-4-1.4-4-4 2.6 0 4 1.4 4 4zM12 15c2.6 0 4-1.4 4-4-2.6 0-4 1.4-4 4z"},
  akker: {"l": "Gewas of akker", "g": [5, 3], "k": "teelt plant kiem land perceel", "d": "M12 21v-9M12 12c0-3.5-2.5-5.5-6.5-5.5 0 3.5 2.5 5.5 6.5 5.5zM12 15.5c0-3 2.5-5 6.5-5 0 3-2.5 5-6.5 5zM5 21h14"},
  kas: {"l": "Kas of tuinbouw", "g": [5], "k": "glastuinbouw kwekerij", "d": "M3 20v-9.5L7.5 6l4.5 4.5L16.5 6 21 10.5V20M2.5 20h19M7.5 6v14M16.5 6v14M12 10.5V20"},
  mest: {"l": "Mest", "g": [5], "k": "mestoverschot mestvergister drijfmest", "d": "M5 20.5c0-2 1.5-3.2 3.2-3.2 0-2 1.6-3.3 3.8-3.3s3.8 1.3 3.8 3.3c1.7 0 3.2 1.2 3.2 3.2zM9 10.5c-1.2-1.5 1.2-2.5 0-4.5M12 9.5c-1.2-1.5 1.2-2.5 0-4.5M15 10.5c-1.2-1.5 1.2-2.5 0-4.5"},
  melk: {"l": "Melk of zuivel", "g": [5], "k": "melkveehouderij melkbus", "d": "M9.5 3h5v3.5l2 3.5v10a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V10l2-3.5zM7.5 13.5h9"},
  koe: {"l": "Koe", "g": [5, 3], "k": "koeien rundvee melkvee", "d": "M7.5 8.5C5.5 8 4 6.5 3.5 4c1.5 1 3 1.5 4.5 1.5h8c1.5 0 3-.5 4.5-1.5-.5 2.5-2 4-4 4.5V13c0 4-1.8 7.5-4.5 7.5S7.5 17 7.5 13zM8.5 15.5h7M10.5 18v.2M13.5 18v.2M10 11.5v.2M14 11.5v.2"},
  varken: {"l": "Varken", "g": [5, 3], "k": "varkens varkenshouderij", "d": "M6.8 8.5L5 3.8l4.8 2.2M17.2 8.5L19 3.8l-4.8 2.2M11 14.5v.2M13 14.5v.2M9.5 10.8v.2M14.5 10.8v.2M5.2 12.8a6.8 6.8 0 1 0 13.6 0a6.8 6.8 0 1 0 -13.6 0M9 14.5a3 2.2 0 1 0 6 0a3 2.2 0 1 0 -6 -0"},
  kip: {"l": "Kip of pluimvee", "g": [5, 3], "k": "kippen vogelgriep legkippen", "d": "M7 9.5a2.5 2.5 0 0 1 5 0V11c2 .5 4.5 0 6.5-2.5.5 5.5-2 10.5-6.5 10.5C8.5 19 6 16.5 6 13zM7 10.5l-2.5.8L7 12.2M8.5 7V5M10.5 7.2V5.5M10 19v2.5M13.5 19v2.5M9 9.5v.2"},
  schaap: {"l": "Schaap", "g": [5, 3], "k": "schapen lammeren kudde", "d": "M10.5 16.5V20M16.5 16.5V20M8.46 9.08A2.29 2.29 0 0 1 11.65 7.23A2.54 2.54 0 0 1 15.75 7.29A2.26 2.26 0 0 1 18.85 9.22A1.84 1.84 0 0 1 19.49 12.12A2.04 2.04 0 0 1 17.37 14.64A2.48 2.48 0 0 1 13.49 15.6A2.46 2.46 0 0 1 9.66 14.54A2.02 2.02 0 0 1 7.67 11.97A1.85 1.85 0 0 1 8.46 9.08", "fill": "M3.67 10.72a2 2.7 -15 1 0 3.86 -1.04a2 2.7 -15 1 0 -3.86 1.04"},
  paard: {"l": "Paard of paardensport", "g": [5, 7, 3], "k": "paarden ruiter manege hoefijzer", "d": "M5.5 20.5V11a6.5 6.5 0 0 1 13 0v9.5H15V11a3 3 0 0 0-6 0v9.5zM7.2 12.5v.2M7.2 16.5v.2M16.8 12.5v.2M16.8 16.5v.2"},
  zon: {"l": "Zon", "g": [6, 8], "k": "zonnig zonnepark", "d": "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"},
  halfbewolkt: {"l": "Half bewolkt", "g": [6], "k": "wolken zon opklaringen", "d": "M8.5 2.5v1.8M2.5 8.5h1.8M4.3 4.3l1.3 1.3M12.7 4.3l-1.3 1.3M5.2 10.6a3.7 3.7 0 1 1 6.8-2.6M10.5 20a3.7 3.7 0 0 1-.4-7.2 5 5 0 0 1 9.6 1.2 3.1 3.1 0 0 1-.4 6z"},
  wolk: {"l": "Bewolkt", "g": [6], "k": "wolk", "d": "M7 18.5a4.5 4.5 0 0 1-.4-8.9 6 6 0 0 1 11.6 1.4 3.8 3.8 0 0 1-.5 7.5z"},
  regen: {"l": "Regen", "g": [6, 4], "k": "bui wateroverlast neerslag", "d": "M7 16.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 16.5zM8.6 19.2l-.7 1.8M12.3 19.2l-.7 1.8M16 19.2l-.7 1.8"},
  motregen: {"l": "Motregen", "g": [6], "k": "miezer lichte regen", "d": "M7 16.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 16.5zM8.5 19.3v.2M12 19.3v.2M15.5 19.3v.2M10.3 21.5v.2M13.8 21.5v.2"},
  onweer: {"l": "Onweer", "g": [6], "k": "bliksem donder bui", "d": "M7 16.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 16.5zM12.8 14.5l-2.3 3.5h3.3l-1.8 3.5"},
  storm: {"l": "Bliksem of noodweer", "g": [6, 0], "k": "onweer inslag", "d": "M13 3L5 13.5h6L10 21l8-10.5h-6z"},
  hagel: {"l": "Hagel", "g": [6], "k": "hagelbui", "d": "M7 16.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 16.5zM7.5 20a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M11 20a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M14.5 20a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"},
  sneeuw: {"l": "Sneeuw", "g": [6], "k": "winter sneeuwval", "d": "M12 20.5L12 3.5M12 7.32L9.87 5.83M12 7.32L14.13 5.83M4.64 16.25L19.36 7.75M16.05 9.66L16.28 7.07M16.05 9.66L18.41 10.76M4.64 7.75L19.36 16.25M16.05 14.34L18.41 13.24M16.05 14.34L16.28 16.93M12 16.68L14.13 18.17M12 16.68L9.87 18.17M7.95 14.34L7.72 16.93M7.95 14.34L5.59 13.24M7.95 9.66L5.59 10.76M7.95 9.66L7.72 7.07"},
  mist: {"l": "Mist", "g": [6], "k": "nevel zicht", "d": "M7 16.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 16.5zM5 19.5h14M8 22h8"},
  wind: {"l": "Wind", "g": [6, 8], "k": "waaien luchtkwaliteit", "d": "M3 8.5h9.5a2.5 2.5 0 1 0-2.5-2.5M3 12.5h15a2.5 2.5 0 1 1-2.5 2.5M3 16.5h7.5a2.5 2.5 0 1 1-2.5 2.5"},
  zwarestorm: {"l": "Storm", "g": [6], "k": "zware storm windhoos", "d": "M4 5h16M6 9h12M8.5 13h8M10.5 17h5M12.5 21h2"},
  windrichting: {"l": "Windrichting", "g": [6], "k": "richting pijl kompas", "d": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M12 6.5l3.5 9.5L12 14l-3.5 2z", "r": 1},
  windkracht: {"l": "Windkracht", "g": [6], "k": "windzak beaufort", "d": "M5 21V3.5M5 5l13.5 2.5v4L5 14M9.5 5.8v7.3M14 6.7v5.6"},
  hitte: {"l": "Temperatuur", "g": [6], "k": "thermometer warmte kou", "d": "M12 3.5a2 2 0 0 0-2 2v8.7a3.5 3.5 0 1 0 4 0V5.5a2 2 0 0 0-2-2zM12 9v7"},
  graden: {"l": "Graden Celsius", "g": [6], "k": "temperatuur", "d": "M4.8 7.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0M19.5 9a5.5 5.5 0 1 0 0 7"},
  hittegolf: {"l": "Hittegolf", "g": [6], "k": "tropisch heet hitteplan", "d": "M9 3.5a2 2 0 0 0-2 2v8.7a3.5 3.5 0 1 0 4 0V5.5a2 2 0 0 0-2-2zM9 10v6.5M17 3.5v1M17 11.5v1M12.8 8h1M20.2 8h1M14 5l.7.7M19.3 10.3l.7.7M20 5l-.7.7M14.7 10.3L14 11M14.8 8a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0"},
  vorst: {"l": "Vorst", "g": [6], "k": "vriezen ijs winter", "d": "M9 3.5a2 2 0 0 0-2 2v8.7a3.5 3.5 0 1 0 4 0V5.5a2 2 0 0 0-2-2zM9 10v6.5M17.5 12.5L17.5 4.5M14.04 10.5L20.96 6.5M14.04 6.5L20.96 10.5"},
  paraplu: {"l": "Neerslagkans", "g": [6], "k": "paraplu regen", "d": "M3 12.5a9 9 0 0 1 18 0zM12 12.5V19a2 2 0 0 0 4 0M12 3.5v-1"},
  maan: {"l": "Nacht of helder", "g": [6], "k": "maan", "d": "M19.5 14.8A8 8 0 1 1 9.2 4.5a7.5 7.5 0 0 0 10.3 10.3z"},
  sport: {"l": "Voetbal", "g": [7], "k": "bal wedstrijd fc twente pec zwolle heracles go ahead eagles", "d": "M12 8.2l3.6 2.6-1.4 4.2H9.8l-1.4-4.2zM12 3.5v4.7M15.6 10.8l4.3-1.4M14.2 15l2.7 3.6M9.8 15l-2.7 3.6M8.4 10.8L4.1 9.4M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"},
  doel: {"l": "Doel", "g": [7], "k": "goal doelpunt", "d": "M3 18.5V5.5h18v13M3 5.5l3.5 3.5M21 5.5L17.5 9M6.5 9h11M6.5 9v6M17.5 9v6M9.8 17.3a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0"},
  stadion: {"l": "Stadion", "g": [7, 2], "k": "sportpark tribune", "d": "M3 10.5v4c0 2.5 4 4.5 9 4.5s9-2 9-4.5v-4M3 10.5a9 4.5 0 1 0 18 0a9 4.5 0 1 0 -18 -0M7.5 10.5a4.5 1.8 0 1 0 9 0a4.5 1.8 0 1 0 -9 -0"},
  hardlopen: {"l": "Hardlopen", "g": [7], "k": "atletiek marathon loop", "d": "M13.7 4.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0M8.5 9l4.5-1.5 3 3.5 3.5.8M13 7.5l-2 5.5 3.5 2.5-1.5 5M11 13l-2.5 3.5H4.5"},
  schaatsen: {"l": "Schaatsen", "g": [7], "k": "ijsbaan natuurijs marathon", "d": "M8 4v8.5a2 2 0 0 0 2 2h7.5a2.5 2.5 0 0 0 0-5H13.5V4zM4 19.5h14.5a2.5 2.5 0 0 0 2.5-2.5M9 14.5v5M16.5 14.5v5"},
  tennis: {"l": "Tennis", "g": [7], "k": "racket padel", "d": "M8.7 9a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0 -11.6 0M10.4 13.1L4 19.5M14.5 3.2v11.6M8.7 9h11.6"},
  hockey: {"l": "Hockey", "g": [7], "k": "stick", "d": "M17 3L10 16.8a3 3 0 0 1-4.8 1M15.7 18.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0"},
  basketbal: {"l": "Basketbal of zaalsport", "g": [7], "k": "volleybal handbal korfbal", "d": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M3.5 12h17M12 3.5v17M6 6c2.8 2.5 2.8 9.5 0 12M18 6c-2.8 2.5-2.8 9.5 0 12"},
  fitness: {"l": "Fitness of sporthal", "g": [7], "k": "sportschool krachtsport", "d": "M3 9.5v5M6.5 7v10M17.5 7v10M21 9.5v5M6.5 12h11"},
  zeilen: {"l": "Zeilen of watersport", "g": [7, 4], "k": "zeilboot kano roeien", "d": "M12 3v14.5M12 4.5l7 10.5h-7M12 8l-5.5 7H12M4 18h16l-2.5 3h-11z"},
  beker: {"l": "Beker of kampioen", "g": [7], "k": "prijs winnaar titel", "d": "M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H5c0 2.2 1.2 3.8 3.2 4M16 5.5h3c0 2.2-1.2 3.8-3.2 4M12 13v4.5M8.5 20.5h7M9.5 17.5h5"},
  medaille: {"l": "Medaille", "g": [7], "k": "olympisch podium", "d": "M7.5 3l4.5 7.5L16.5 3M12 13.5v4M7 15.5a5 5 0 1 0 10 0a5 5 0 1 0 -10 0"},
  roos: {"l": "Roos of doelwit", "g": [7, 10], "k": "darts doel ambitie", "d": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M7.2 12a4.8 4.8 0 1 0 9.6 0a4.8 4.8 0 1 0 -9.6 0M10.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0"},
  finish: {"l": "Start of finish", "g": [7, 10], "k": "vlag einde begin motorsport", "d": "M6 21V4M6 5h11l-2 3.5 2 3.5H6"},
  windmolen: {"l": "Windmolen", "g": [8], "k": "windpark windturbine", "d": "M8.8 21.6h6.4", "fill": "M11.3 10.4h1.4l1 11.2h-3.4z", "spin": "M12 9.8V3.2M12 9.8l5.8 3.3M12 9.8l-5.8 3.3", "cx": 12, "cy": 9.8},
  zonnepaneel: {"l": "Zonnepaneel", "g": [8], "k": "zonnepark zonneweide", "d": "M5.5 6h13l2.5 9.5H3zM4.3 10.7h15.4M9.8 6L8.5 15.5M14.2 6l1.3 9.5M12 15.5V20M8.5 20.5h7"},
  stroom: {"l": "Stroom", "g": [8], "k": "stekker netcongestie laadpunt elektriciteit", "d": "M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4"},
  hoogspanning: {"l": "Hoogspanning of stroomnet", "g": [8], "k": "hoogspanningsmast tennet netcongestie", "d": "M9 21l2.5-17.5h1L15 21M7 8h10M5.5 12.5h13M7 8v1.5M17 8v1.5M5.5 12.5V14M18.5 12.5V14M10 15l4.3 3.5M14 15l-4.3 3.5"},
  batterij: {"l": "Batterij of opslag", "g": [8], "k": "accu energieopslag", "d": "M3.5 8h15v8h-15zM18.5 10.5H21v3h-2.5M7 10.8v2.4M10 10.8v2.4M13 10.8v2.4"},
  gas: {"l": "Gas", "g": [8], "k": "gaswinning aardgas gasleiding", "d": "M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.5.5-2.5 1.5-3.5 0 1.5 1 2.5 2 2.5 0-2.5-.5-4 .5-7zM5 20h14M7.5 17.5h9"},
  waterstof: {"l": "Waterstof", "g": [8], "k": "h2 groene waterstof", "d": "M4.5 7v10M4.5 12H11M11 7v10M15 14.2a1.9 1.9 0 0 1 3.7.6c0 1.3-3.7 2.5-3.7 4.7h4"},
  kernenergie: {"l": "Kernenergie", "g": [8], "k": "kerncentrale atoom", "d": "M3.2 12a8.8 3.3 0 1 0 17.6 0a8.8 3.3 0 1 0 -17.6 -0M7.6 4.38a8.8 3.3 60 1 0 8.8 15.24a8.8 3.3 60 1 0 -8.8 -15.24M7.6 19.62a8.8 3.3 -60 1 0 8.8 -15.24a8.8 3.3 -60 1 0 -8.8 15.24M11.1 12a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0"},
  warmte: {"l": "Warmte", "g": [8], "k": "warmtenet geothermie aardwarmte", "d": "M7 20c-2-3 2-5 0-8s2-5 0-8M12 20c-2-3 2-5 0-8s2-5 0-8M17 20c-2-3 2-5 0-8s2-5 0-8"},
  afval: {"l": "Afval", "g": [8], "k": "container vuilnis milieustraat", "d": "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13.5h9l1-13.5M10 11v6M14 11v6"},
  geluid: {"l": "Geluid of overlast", "g": [8, 0], "k": "geluidsoverlast lawaai herrie", "d": "M4 9.5v5h3.5l5 4v-13l-5 4zM16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"},
  virus: {"l": "Virus of besmetting", "g": [9, 5], "k": "vogelgriep blauwtong corona uitbraak ziekte", "d": "M12 3.5V7M12 17v3.5M3.5 12H7M17 12h3.5M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0"},
  mensen: {"l": "Inwoners of mensen", "g": [9], "k": "bevolking groep bewoners", "d": "M3.5 19.5c0-3.4 2.4-5.5 5.5-5.5s5.5 2.1 5.5 5.5M16.5 14c2.6.2 4.2 2 4.2 5M6.2 8a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0M14.6 8.6a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0"},
  politiek: {"l": "Politiek of verkiezingen", "g": [9], "k": "stemmen stembus raad", "d": "M4 11h16v9.5H4zM9 11V5h6v6M9.5 15.5h5"},
  geld: {"l": "Geld of economie", "g": [9], "k": "euro kosten subsidie", "d": "M15.3 8.8a4.3 4.3 0 1 0 0 6.4M7.5 10.8h5.5M7.5 13.2h5.5M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"},
  baan: {"l": "Werk of banen", "g": [9], "k": "werkgelegenheid koffer bedrijf", "d": "M4 8h16v11.5H4zM9 8V5h6v3M4 13h16M12 12v2.2"},
  toegankelijk: {"l": "Toegankelijkheid", "g": [9], "k": "rolstoel gehandicapten", "d": "M8.3 4.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0M10 8v6h5l2.5 5.5M10 10.5h4.5M8 12a5.2 5.2 0 1 0 6.8 6.5"},
  telefoon: {"l": "Melding of telefoon", "g": [9], "k": "bellen meldpunt 112", "d": "M6.5 3.5h3l1.5 4.5-2 1.5c1 2.2 2.8 4 5 5l1.5-2 4.5 1.5v3c0 1.1-.9 2-2 2C10.5 18.5 5.5 13.5 4.5 5.5c0-1.1.9-2 2-2z"},
  wifi: {"l": "Internet of storing", "g": [9], "k": "wifi glasvezel bereik", "d": "M3 9a13 13 0 0 1 18 0M6 12.5a8.5 8.5 0 0 1 12 0M9 16a4.5 4.5 0 0 1 6 0M12 19.5v.3"},
  muziek: {"l": "Muziek of festival", "g": [9], "k": "concert optreden", "d": "M9 18V5.5l10-2V16M4 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M14 16a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"},
  evenement: {"l": "Evenement", "g": [9, 10], "k": "ster feest", "d": "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"},
  kermis: {"l": "Kermis of attractie", "g": [9], "k": "reuzenrad pretpark", "d": "M5 10.5a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M12 3.5v14M5 10.5h14M9 21l3-10.5L15 21M6.5 21h11"},
  kroon: {"l": "Koningshuis of feest", "g": [9], "k": "koningsdag kroon", "d": "M4 18L3 7.5l5 4.5 4-7 4 7 5-4.5L20 18zM4 21h16"},
  herdenking: {"l": "Herdenking", "g": [9], "k": "kaars 4 mei stille tocht", "d": "M9.5 21V11h5v10M7 21h10M12 11V8.8M12 3c1.3 1.4 1.8 2.3 1.8 3.3a1.8 1.8 0 0 1-3.6 0c0-1 .5-1.9 1.8-3.3z"},
  camping: {"l": "Camping", "g": [9], "k": "tent kamperen recreatie", "d": "M3 20L12 5l9 15zM9 20l3-6 3 6M12 5V3"},
  camera: {"l": "Beeld of foto", "g": [9, 10], "k": "video opname", "d": "M4 8h4l1.5-2h5L16 8h4v10H4zM12 10.2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"},
  info: {"l": "Informatie", "g": [10], "k": "uitleg", "d": "M12 11v7M12 6.5v.4"},
  vraag: {"l": "Vraag of onbekend", "g": [10], "k": "vraagteken onduidelijk", "d": "M9 9.2a3 3 0 1 1 4.7 2.5c-1.1.7-1.7 1.4-1.7 2.6M12 17.6v.3"},
  check: {"l": "Ja of open", "g": [10], "k": "vinkje goedgekeurd akkoord", "d": "M5 12.5l4.5 4.5L19 7.5"},
  kruis: {"l": "Nee of gesloten", "g": [10], "k": "afgewezen dicht", "d": "M6 6l12 12M18 6L6 18"},
  omhoog: {"l": "Pijl of stijging", "g": [10], "k": "pijl omhoog meer groei richting", "d": "M12 20V4.5M5.5 11L12 4.5 18.5 11", "r": 1},
  omlaag: {"l": "Daling", "g": [10], "k": "pijl omlaag minder krimp", "d": "M12 4v15.5M5.5 13l6.5 6.5 6.5-6.5"},
  procent: {"l": "Percentage", "g": [10], "k": "procent aandeel", "d": "M6 18L18 6M5.2 7.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0M14.2 16.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0"},
  tijd: {"l": "Tijdstip", "g": [10], "k": "klok uur", "d": "M12 7v5l3.5 2M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"},
  kalender: {"l": "Datum", "g": [10], "k": "agenda dag", "d": "M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4"},
  pin: {"l": "Locatie", "g": [10], "k": "plek punt adres", "d": "M12 21c-4-5-6.5-8.2-6.5-11.5a6.5 6.5 0 0 1 13 0C18.5 12.8 16 16 12 21zM9.7 9.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0"},
  oog: {"l": "Toezicht of zicht", "g": [10], "k": "camera bewaking kijken", "d": "M2.5 12c2.5-4.3 5.8-6.5 9.5-6.5s7 2.2 9.5 6.5c-2.5 4.3-5.8 6.5-9.5 6.5S5 16.3 2.5 12zM9.2 12a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0"},
  slot: {"l": "Slot of beveiliging", "g": [10], "k": "gesloten veilig", "d": "M6 11h12v9.5H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 14.5V17"},
  tekstballon: {"l": "Reactie of quote", "g": [10], "k": "citaat mening", "d": "M4 5h16v11h-8l-4.5 4v-4H4z"},
  document: {"l": "Rapport of besluit", "g": [10], "k": "vergunning brief plan", "d": "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"}
};
/*END-ICONS*/
/* een kleur die wegvalt tegen de ondergrond wordt de accentkleur: wit op wit, of Oost Blauw op de blauwe omgeving */
function colOf(c, T) { var v = P[c]; return !v || v === T.bg || (v === T.fr && lum(T.bg) < 0.55) ? (T.accent !== T.bg ? T.accent : lum(T.bg) > 0.55 ? P.donker : '#FFFFFF') : v; }
function fmtKm(m) { return m >= 1000 ? (m / 1000).toLocaleString('nl-NL', { maximumFractionDigits: m >= 20000 ? 0 : 1 }) + ' km' : Math.round(m / 10) * 10 + ' m'; }
/* ---------- animatie: tijdlijn ---------- */
function c01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function eio(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
function eout(p) { return 1 - Math.pow(1 - p, 3); }
function eback(p) { var c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
function ebounce(p) { var n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; }
function vis1(x) { return !x.hidden; }
/* Volgorde: camera, kleuren, routes en vormen, markers één voor één, daarna stilstaan. */
function timeline(cfg) {
  var a = cfg.anim || {}; if (!a.on) return null;
  var D = Math.max(3, +a.dur || 8), hold = Math.min(3, Math.max(1.4, D * 0.22)), t = 0.35, build = a.build !== false, st = cfg.type === 'street';
  var sh = (cfg.shapes || []).filter(vis1), mk = (cfg.markers || []).filter(vis1);
  var hasAreas = build && !st && (cfg.type === 'choro' || cfg.type === 'symbol' || ((cfg.hl || {}).codes || []).length > 0);
  var wc = a.cam && a.cam !== 'none' ? 3 : 0, wa = hasAreas ? 2.2 : 0, sw = sh.map(function (s) { return !build ? 0 : s.kind === 'route' || s.kind === 'line' ? 2 : 0.7; }), ws = sw.reduce(function (x, y) { return x + y; }, 0), wm = build && mk.length ? 0.5 + 0.5 * mk.length : 0;
  var tot = wc + wa + ws + wm, k = tot ? Math.min(1, (D - hold - t) / tot) : 0, TL = { dur: D, loop: a.loop === true, motion: a.motion || 'pop', sh: {}, mk: {}, build: build };
  TL.cam = [t, t += wc * k]; TL.areas = hasAreas ? [t, t += wa * k] : null;
  if (build) sh.forEach(function (s, i) { TL.sh[s.id] = [t, t += sw[i] * k]; });
  var span = wm * k, pop = Math.min(0.55, span), step = mk.length > 1 ? (span - pop) / (mk.length - 1) : 0;
  if (build) mk.forEach(function (m, i) { TL.mk[m.id] = [t + i * step, t + i * step + pop]; }); t += span; TL.end = t;
  return TL;
}
function animState(cfg, t, live) {
  var TL = t != null ? timeline(cfg) : null;
  function pr(w) { if (!TL || !w) return 1; return w[1] <= w[0] ? (t >= w[0] ? 1 : 0) : c01((t - w[0]) / (w[1] - w[0])); }
  var lt = TL ? Math.max(TL.cam[1], TL.areas ? TL.areas[1] - 0.25 : 0) : 0, on = !!(cfg.anim && cfg.anim.on);
  return { TL: TL, t: TL ? t : null, pr: pr, on: on, live: !!live, sp: function (s) { return TL ? pr(TL.sh[s.id]) : 1; }, mp: function (m) { return TL ? pr(TL.mk[m.id]) : 1; }, la: TL ? c01((t - lt) / 0.45) : 1 };
}
function cutLine(P2, f) {
  if (f >= 1 || P2.length < 2) return P2; var len = 0, seg = [], i;
  for (i = 1; i < P2.length; i++) { seg.push(Math.sqrt(Math.pow(P2[i][0] - P2[i - 1][0], 2) + Math.pow(P2[i][1] - P2[i - 1][1], 2))); len += seg[i - 1]; }
  var want = len * f, out = [P2[0]];
  for (i = 0; i < seg.length; i++) { if (want <= seg[i]) { var q = seg[i] ? want / seg[i] : 0; out.push([P2[i][0] + (P2[i + 1][0] - P2[i][0]) * q, P2[i][1] + (P2[i + 1][1] - P2[i][1]) * q]); return out; } want -= seg[i]; out.push(P2[i + 1]); }
  return out;
}
var MSIZE = { s: 0.72, m: 1, l: 1.4, xl: 1.9 };
function drawMarkers(mk, X, Y, TT, boxes, free, R, A, CI) {
  var out = '', t = A && A.TL ? A.t : null, motion = A && A.TL ? A.TL.motion : 'pop', D = A && A.TL ? A.TL.dur : 8, still = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  mk.forEach(function (m, i) {
    var T = typeof TT === 'function' ? TT(m.lon, m.lat) : TT, rc = T.ring || T.bg, px = X(m.lon), py = Y(m.lat), col = colOf(m.color, T), st = m.style || 'pin', a = '', lab = m.label !== false && m.name, ax, ay, r, fg = lum(col) > 0.6 ? P.donker : '#fff', p = A ? A.mp(m) : 1, ks = MSIZE[m.size] || 1;
    if (px < R[0] - 20 || px > R[0] + R[2] + 20 || py < R[1] - 20 || py > R[1] + R[3] + 30) return;
    if (st === 'pin') { a = '<path d="M0 0C-3.2-7-9.5-11-9.5-17.5a9.5 9.5 0 1 1 19 0C9.5-11 3.2-7 0 0Z" fill="' + col + '" stroke="' + rc + '" stroke-width="1.5"/><circle cy="-17.5" r="3.6" fill="' + fg + '"/>'; boxes.push([px - 11, py - 28, px + 11, py + 1]); ax = 13; ay = -17.5; r = 10; }
    else if (st === 'num') { a = '<circle r="11" fill="' + col + '" stroke="' + rc + '" stroke-width="1.5"/><text y="4.3" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + fg + '">' + (i + 1) + '</text>'; boxes.push([px - 12, py - 12, px + 12, py + 12]); ax = 15; ay = 0; r = 12; }
    else if (st === 'icon') {
      var cu = CI && CI[m.icon], ic = ICONS[m.icon] || ICONS.info, pa = ' fill="none" stroke="' + fg + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"', sp = '', rot = ic.r && +m.rot ? ' transform="rotate(' + (+m.rot) + ' 12 12)"' : '';
      if (ic.spin) { var turns = Math.max(1, Math.round(150 * D / 120)), ang = t != null ? (t * 120 * turns / D) % 360 : 0; sp = '<path d="' + ic.spin + '"' + pa + (t != null ? ' transform="rotate(' + ang.toFixed(1) + ' ' + ic.cx + ' ' + ic.cy + ')"' : '') + '>' + (t == null && A && A.live && A.on && !still ? '<animateTransform attributeName="transform" type="rotate" from="0 ' + ic.cx + ' ' + ic.cy + '" to="360 ' + ic.cx + ' ' + ic.cy + '" dur="2.4s" repeatCount="indefinite"/>' : '') + '</path>'; }
      a = '<circle r="14" fill="' + col + '" stroke="' + rc + '" stroke-width="2"/>' + (cu ? '<image href="' + (fg === '#fff' ? cu.w : cu.d) + '" x="-10" y="-10" width="20" height="20"/>' : '<g transform="translate(-9.6 -9.6) scale(.8)"><g' + rot + '>' + (ic.fill ? '<path d="' + ic.fill + '" fill="' + fg + '"/>' : '') + '<path d="' + ic.d + '"' + pa + '/>' + sp + (ic.spin ? '<circle cx="' + ic.cx + '" cy="' + ic.cy + '" r="1.7" fill="' + fg + '"/>' : '') + '</g></g>'); boxes.push([px - 15, py - 15, px + 15, py + 15]); ax = 19; ay = 0; r = 15;
    }
    else {
      var ring = '';
      if (st === 'pulse') { if (t != null) { var per = D / Math.max(1, Math.round(D / 1.8)), ph = (t % per) / per; ring = '<circle r="' + (13 * (0.5 + ph)).toFixed(1) + '" fill="' + col + '" fill-opacity="' + (0.3 * (1 - ph)).toFixed(2) + '"/>'; } else ring = '<circle class="rk-pulse" r="13" fill="' + col + '" fill-opacity=".25"/>'; }
      a = ring + '<circle r="6.5" fill="' + col + '" stroke="' + rc + '" stroke-width="2"/>'; boxes.push([px - 8, py - 8, px + 8, py + 8]); ax = st === 'pulse' ? 17 : 11; ay = 0; r = st === 'pulse' ? 14 : 8;
    }
    if (ks !== 1) { var mb = boxes[boxes.length - 1]; mb[0] = px + (mb[0] - px) * ks; mb[2] = px + (mb[2] - px) * ks; mb[1] = py + (mb[1] - py) * ks; mb[3] = py + (mb[3] - py) * ks; ax *= ks; ay *= ks; r *= ks; }
    var lt = '';
    if (lab) {
      var w = tw(m.name, 13, 600), opts = { r: [px + ax, py + ay - 9, px + ax + w, py + ay + 7], l: [px - ax - w, py + ay - 9, px - ax, py + ay + 7], t: [px - w / 2, py + ay - r - 20, px + w / 2, py + ay - r - 4], b: [px - w / 2, py + (st === 'pin' ? 5 : r + 3), px + w / 2, py + (st === 'pin' ? 21 : r + 19)] }, order = m.lp && m.lp !== 'a' ? [m.lp] : ['r', 'l', 't', 'b'], pick = null, lo = p >= 1 ? 1 : c01((p - 0.55) / 0.45);
      /* liefst een plek waar het label op hetzelfde vlak blijft als de marker, zodat het niet over een grens met een andere kleur loopt */
      if (TT.px && order.length > 1) order.forEach(function (k) { var q = opts[k], ym = (q[1] + q[3]) / 2; if (!pick && free(q) && TT.px(q[0] + 2, ym).bg === T.bg && TT.px(q[2] - 2, ym).bg === T.bg) pick = q; });
      order.forEach(function (k) { if (!pick && free(opts[k])) pick = opts[k]; }); if (!pick) pick = opts[order[0]]; boxes.push(pick);
      var hb = T.bg; if (T.clear && TT.px) [2, w / 2, w - 2].forEach(function (dx) { if (!TT.px(pick[0] + dx, (pick[1] + pick[3]) / 2).clear) hb = T.hbg; });
      lt = '<text x="' + (pick[0] - px).toFixed(1) + '" y="' + (pick[1] - py + 12.5).toFixed(1) + '" font-size="13" font-weight="600" fill="' + T.ink + '" stroke="' + hb + '" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"' + (lo < 1 ? ' opacity="' + lo.toFixed(2) + '"' : '') + '>' + esc(m.name) + '</text>';
    }
    if (p <= 0) return;
    var tf = ks !== 1 ? 'scale(' + ks + ')' : '', op = 1;
    if (p < 1) { if (motion === 'drop') { tf = 'translate(0 ' + (-(1 - ebounce(p)) * 46).toFixed(1) + ')' + (tf ? ' ' + tf : ''); op = c01(p * 5); } else if (motion === 'fade') op = p; else tf = 'scale(' + (ks * Math.max(0.01, eback(p))).toFixed(3) + ')'; }
    var tr = tf ? ' transform="' + tf + '"' : '';
    out += '<g class="rk-m" data-m="' + esc(m.id) + '" transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"' + (op < 1 ? ' opacity="' + op.toFixed(2) + '"' : '') + '><g' + tr + '>' + a + '</g>' + lt + '</g>';
  });
  return out;
}
function drawShapes(shapes, X, Y, TT, o) {
  o = o || {}; var out = '', hs = '', A = o.A;
  /* een vorm die over meerdere vlakken loopt, neemt de kleuren van het vlak waar hij het meest op ligt */
  function pickT(s) {
    if (typeof TT !== 'function') return TT; var pts = s.pts || [], n = Math.min(9, pts.length), cnt = {}, best = null;
    for (var i = 0; i < n; i++) { var q = pts[n < 2 ? 0 : Math.round(i * (pts.length - 1) / (n - 1))], t = TT(q[0], q[1]); cnt[t.bg] = (cnt[t.bg] || 0) + 1; if (!best || cnt[t.bg] > cnt[best.bg]) best = t; }
    return best || TT(0, 0);
  }
  function halo(T, x, y, txt, size, fill, anchor, weight) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + size + '" font-weight="' + (weight || 600) + '" fill="' + fill + '" stroke="' + T.bg + '" stroke-width="' + Math.max(3.5, size / 4) + '" stroke-linejoin="round" paint-order="stroke" pointer-events="none">' + esc(txt) + '</text>'; }
  (shapes || []).forEach(function (s) {
    if (s.hidden) return;
    var T = pickT(s), col = s.color === 'ink' ? T.ink : colOf(s.color, T), P2 = (s.pts || []).map(function (p) { return [X(p[0]), Y(p[1])]; }), sel = o.edit && o.sel === s.id, g = '', i, d, p = A ? A.sp(s) : 1, gop = 1;
    if (!P2.length || p <= 0) return;
    var pth = function (a) { return 'M' + a.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'); };
    if (s.kind === 'line' || s.kind === 'route' || s.kind === 'area') {
      var PV = s.kind !== 'area' && p < 1 ? cutLine(P2, eio(p)) : P2; d = pth(PV) + (s.kind === 'area' ? 'Z' : '');
      var w = +s.width || (s.kind === 'area' ? 2 : 4), dash = s.dash ? ' stroke-dasharray="' + (w * 2.2).toFixed(1) + ' ' + (w * 1.8).toFixed(1) + '"' : '';
      if (s.kind === 'area') { gop = eout(p); g += '<path d="' + d + '" fill="' + col + '" fill-opacity="' + (s.fillOp == null ? 0.22 : s.fillOp) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round"' + dash + '/>'; }
      else {
        if (PV.length > 1) g += '<path d="' + d + '" fill="none" stroke="' + T.bg + '" stroke-opacity=".9" stroke-width="' + (w + 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="' + (s.dash ? 'butt' : 'round') + '" stroke-linejoin="round"' + dash + '/>';
        if (s.arrow && PV.length > 1) { var e = PV[PV.length - 1], b = PV[PV.length - 2], k = PV.length - 2; while (k > 0 && Math.abs(e[0] - b[0]) + Math.abs(e[1] - b[1]) < 6) b = PV[--k]; var an = Math.atan2(e[1] - b[1], e[0] - b[0]) * 180 / Math.PI, a = w * 2.4 + 5; g += '<path transform="translate(' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + ') rotate(' + an.toFixed(1) + ')" d="M' + (a * 0.75).toFixed(1) + ' 0L' + (-a * 0.7).toFixed(1) + ' ' + (-a * 0.72).toFixed(1) + 'L' + (-a * 0.3).toFixed(1) + ' 0L' + (-a * 0.7).toFixed(1) + ' ' + (a * 0.72).toFixed(1) + 'Z" fill="' + col + '" stroke="' + T.bg + '" stroke-width="1.5" stroke-linejoin="round"/>'; }
        if (s.kind === 'route') {
          var ends = s.way && s.way.length > 1 ? [s.way[0], s.way[s.way.length - 1]] : s.pts.length > 1 ? [s.pts[0], s.pts[s.pts.length - 1]] : [];
          ends.forEach(function (q, j) { if (j === 1 && p < 1) return; g += '<circle cx="' + X(q[0]).toFixed(1) + '" cy="' + Y(q[1]).toFixed(1) + '" r="' + (w * 0.5 + 3.5) + '" fill="' + (T.clear ? '#FFFFFF' : T.bg) + '" stroke="' + col + '" stroke-width="3"/>'; });
          if (p < 1 && PV.length > 1) g += '<circle cx="' + PV[PV.length - 1][0].toFixed(1) + '" cy="' + PV[PV.length - 1][1].toFixed(1) + '" r="' + (w * 0.7 + 3.5).toFixed(1) + '" fill="' + col + '" stroke="' + T.bg + '" stroke-width="2.5"/>';
        }
      }
      g += '<path d="' + pth(P2) + (s.kind === 'area' ? 'Z' : '') + '" fill="' + (s.kind === 'area' ? '#000' : 'none') + '" fill-opacity="0" stroke="#000" stroke-opacity="0" stroke-width="16" stroke-linejoin="round" pointer-events="all"/>';
      var lab = s.label || (s.kind === 'route' && s.showDist !== false && s.dist ? fmtKm(s.dist) : '');
      if (lab && P2.length > 1 && p >= 1) {
        var lx, ly;
        if (s.kind === 'area') { lx = 0; ly = 0; P2.forEach(function (q) { lx += q[0] / P2.length; ly += q[1] / P2.length; }); ly += 4; }
        else { var len = 0, seg = []; for (i = 1; i < P2.length; i++) { var dl = Math.sqrt(Math.pow(P2[i][0] - P2[i - 1][0], 2) + Math.pow(P2[i][1] - P2[i - 1][1], 2)); seg.push(dl); len += dl; } var half = len / 2; for (i = 0; i < seg.length; i++) { if (half <= seg[i] || i === seg.length - 1) { var f = seg[i] ? Math.min(1, half / seg[i]) : 0; lx = P2[i][0] + (P2[i + 1][0] - P2[i][0]) * f; ly = P2[i][1] + (P2[i + 1][1] - P2[i][1]) * f - w / 2 - 7; break; } half -= seg[i]; } }
        g += halo(T, lx, ly, lab, 12.5, T.ink);
      }
      if (sel && !s.imported) {
        var hp = (s.kind === 'route' ? s.way || [] : s.pts).map(function (q) { return [X(q[0]), Y(q[1])]; });
        if (s.kind !== 'route') for (i = 0; i < hp.length - (s.kind === 'area' && hp.length > 2 ? 0 : 1); i++) { var ha = hp[i], hb = hp[(i + 1) % hp.length]; if (Math.abs(ha[0] - hb[0]) + Math.abs(ha[1] - hb[1]) > 34) hs += '<circle class="rk-h rk-hm" data-hm="' + esc(s.id) + ':' + i + '" cx="' + ((ha[0] + hb[0]) / 2).toFixed(1) + '" cy="' + ((ha[1] + hb[1]) / 2).toFixed(1) + '" r="5" fill="#1361FF" fill-opacity=".75" stroke="#fff" stroke-width="2"/>'; }
        hp.forEach(function (q, j) { hs += '<circle class="rk-h" data-h="' + esc(s.id) + ':' + j + '" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="7.5" fill="#fff" stroke="#1361FF" stroke-width="3"/>'; });
      }
    } else if (s.kind === 'circle') {
      var r = Math.max(3, Math.abs(Y(s.pts[0][1] + (+s.r || 250) / 111320) - P2[0][1])) * eout(p); gop = c01(p * 1.6);
      g += '<circle cx="' + P2[0][0].toFixed(1) + '" cy="' + P2[0][1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + col + '" fill-opacity="' + (s.fillOp == null ? 0.18 : s.fillOp) + '" stroke="' + col + '" stroke-width="' + (+s.width || 2) + '"' + (s.dash ? ' stroke-dasharray="6 5"' : '') + ' pointer-events="all"/><circle cx="' + P2[0][0].toFixed(1) + '" cy="' + P2[0][1].toFixed(1) + '" r="2.5" fill="' + col + '"/>';
      var cl = s.label != null && s.label !== '' ? s.label : s.showDist === false ? '' : 'straal ' + fmtKm(+s.r || 250); if (cl && p >= 1) g += halo(T, P2[0][0], P2[0][1] - r - 7, cl, 12.5, T.ink);
      if (sel) hs += '<circle class="rk-h" data-hr="' + esc(s.id) + '" cx="' + (P2[0][0] + r).toFixed(1) + '" cy="' + P2[0][1].toFixed(1) + '" r="7.5" fill="#fff" stroke="#1361FF" stroke-width="3"/>';
    } else if (s.kind === 'text') {
      var size = { s: 13, m: 17, l: 23 }[s.size || 'm'] || 17; gop = eout(p); g += '<text x="' + P2[0][0].toFixed(1) + '" y="' + (P2[0][1] + size * 0.35).toFixed(1) + '" text-anchor="middle" font-size="' + size + '" font-weight="700" fill="' + col + '" stroke="' + T.bg + '" stroke-width="' + Math.max(3.5, size / 4) + '" stroke-linejoin="round" paint-order="stroke" pointer-events="all">' + esc(s.text || 'Tekst') + '</text>';
    } else if (s.kind === 'image' && s.img) {
      var iw = +s.w || 90, ih = iw * (s.ar || 1); gop = eout(p); g += '<image href="' + s.img + '" x="' + (P2[0][0] - iw / 2).toFixed(1) + '" y="' + (P2[0][1] - ih / 2).toFixed(1) + '" width="' + iw + '" height="' + ih.toFixed(1) + '" pointer-events="all"/>' + (sel ? '<rect x="' + (P2[0][0] - iw / 2 - 3).toFixed(1) + '" y="' + (P2[0][1] - ih / 2 - 3).toFixed(1) + '" width="' + (iw + 6) + '" height="' + (ih + 6).toFixed(1) + '" fill="none" stroke="#1361FF" stroke-width="1.5" stroke-dasharray="4 3"/>' : '');
    }
    out += '<g class="rk-g" data-g="' + esc(s.id) + '"' + (gop < 1 ? ' opacity="' + gop.toFixed(2) + '"' : '') + '>' + g + '</g>';
  });
  return out + hs;
}
/* schaalbalk en noordpijl */
function furniture(cfg, TT, X, R, lat, boxes, xoff, lift) {
  var sh = cfg.show || {}, s = '', T;
  function tOf(px, py) { return typeof TT === 'function' ? TT(px, py) : TT; }
  if (sh.scale) {
    var ppm = Math.abs(X(1) - X(0)) / (111320 * Math.cos(lat * Math.PI / 180)), maxM = 110 / ppm, pw = Math.pow(10, Math.floor(Math.log(maxM) / Math.LN10)), f = maxM / pw, m = (f >= 5 ? 5 : f >= 2 ? 2 : 1) * pw, w = m * ppm, x = R[0] + 16 + (xoff || 0), y = R[1] + R[3] - 16 - (lift || 0), d = 'M' + x.toFixed(1) + ' ' + (y - 5) + 'V' + y + 'h' + w.toFixed(1) + 'v-5';
    T = tOf(x + w / 2, y - 4);
    s += '<g pointer-events="none"><path d="' + d + '" fill="none" stroke="' + T.bg + '" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + T.ink + '" stroke-width="1.6"/><text x="' + (x + w / 2).toFixed(1) + '" y="' + (y - 8) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + T.ink + '" stroke="' + T.bg + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke">' + (m >= 1000 ? (m / 1000).toLocaleString('nl-NL') + ' km' : m + ' m') + '</text></g>';
    if (boxes) boxes.push([x - 4, y - 24, x + w + 4, y + 6]);
  }
  if (sh.north) { var nx = R[0] + 30, ny = R[1] + 38; T = tOf(nx, ny); s += '<g pointer-events="none" transform="translate(' + nx + ' ' + ny + ')"><circle r="15" fill="' + T.bg + '" fill-opacity=".9" stroke="' + T.ink + '" stroke-opacity=".18"/><path d="M0 -2.5L4.6 9 0 6.4 -4.6 9Z" fill="' + T.ink + '"/><text y="-4.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + T.ink + '">N</text></g>'; if (boxes) boxes.push([nx - 17, ny - 17, nx + 17, ny + 17]); }
  return s;
}
function overlay(cfg, T, X, Y, R, o) {
  o = o || {}; T = streetSurface(T); var boxes = [], free = function (b) { if (b[0] < R[0] + 4 || b[2] > R[0] + R[2] - 4 || b[1] < R[1] + 4 || b[3] > R[1] + R[3] - 4) return false; for (var i = 0; i < boxes.length; i++) { var c = boxes[i]; if (b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) return false; } return true; };
  var A = animState(cfg, o.t, o.live), fu = o.lat != null ? furniture(cfg, T, X, R, o.lat, boxes) : '';
  return drawShapes(cfg.shapes, X, Y, T, { edit: o.edit, sel: o.sel, A: A }) + drawMarkers((cfg.markers || []).filter(vis1), X, Y, T, boxes, free, R, A, cfg.icons) + fu;
}
function svgImage(svg) { return new Promise(function (ok, no) { var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), img = new Image(); img.onload = function () { var fin = function () { URL.revokeObjectURL(url); ok(img); }; if (img.decode) img.decode().then(fin, fin); else fin(); }; img.onerror = function () { URL.revokeObjectURL(url); no(new Error('svg')); }; img.src = url; }); }
/* speelt de animatie af: roept set(t) per beeld aan en set(null) na afloop. Zonder herhalen stopt hij op het eindbeeld zodra de beweging klaar is. */
function player(getCfg, set) {
  var raf = 0, t0 = 0, on = false;
  function frame(now) { if (!on) return; var c = getCfg(), a = c.anim || {}, D = Math.max(3, +a.dur || 8), t = (now - t0) / 1000, loop = a.loop === true, TL = loop ? null : timeline(c), end = TL ? Math.min(D, TL.end + 0.6) : D; if (t >= end) { if (loop) { t0 = now; t = 0; } else { api.stop(); return; } } set(t); raf = requestAnimationFrame(frame); }
  var api = { play: function () { var a = getCfg().anim; if (!a || !a.on) return; cancelAnimationFrame(raf); on = true; t0 = performance.now(); raf = requestAnimationFrame(frame); if (api.onState) api.onState(true); }, stop: function () { var was = on; on = false; cancelAnimationFrame(raf); set(null); if (was && api.onState) api.onState(false); }, playing: function () { return on; } };
  return api;
}
/* wat pak je vast? marker, hoekpunt of los object */
function grab(cfg, target, sel) {
  var t = target && target.closest && target.closest('[data-h],[data-hm],[data-hr],[data-m],[data-g]'); if (!t) return null;
  var h = t.getAttribute('data-h'), hm = t.getAttribute('data-hm'), hr = t.getAttribute('data-hr'), mid = t.getAttribute('data-m'), gid = t.getAttribute('data-g');
  function shp(id) { return (cfg.shapes || []).filter(function (x) { return x.id === id; })[0]; }
  if (h) { var p = h.split(':'), s = shp(p[0]); if (!s) return null; var arr = s.kind === 'route' ? s.way : s.pts; return { shape: s, handle: +p[1], set: function (lon, lat) { arr[+p[1]] = [lon, lat]; if (s.kind === 'route' && s.way.length < 3 && !s.routed) s.pts = s.way.slice(); } }; }
  if (hm) { var q = hm.split(':'), s2 = shp(q[0]); if (!s2) return null; var idx = +q[1] + 1, ins = false; return { shape: s2, set: function (lon, lat) { if (!ins) { s2.pts.splice(idx, 0, [lon, lat]); ins = true; } else s2.pts[idx] = [lon, lat]; } }; }
  if (hr) { var s3 = shp(hr); if (!s3) return null; return { shape: s3, set: function (lon, lat) { var c = s3.pts[0], dy = (lat - c[1]) * 111320, dx = (lon - c[0]) * 111320 * Math.cos(c[1] * Math.PI / 180), d = Math.sqrt(dx * dx + dy * dy); s3.r = Math.max(10, d > 300 ? Math.round(d / 10) * 10 : Math.round(d)); } }; }
  if (mid) { var m = (cfg.markers || []).filter(function (x) { return x.id === mid; })[0]; return m ? { marker: m, set: function (lon, lat) { m.lon = lon; m.lat = lat; } } : null; }
  var sh = shp(gid); if (!sh) return null;
  /* een lijn of gebied verschuif je in zijn geheel, maar pas als hij geselecteerd is */
  if (sh.kind === 'route' || sh.imported || ((sh.kind === 'line' || sh.kind === 'area') && sel !== sh.id)) return { shape: sh, set: null };
  var st = null, orig = null;
  return { shape: sh, set: function (lon, lat) { if (!st) { st = [lon, lat]; orig = sh.pts.map(function (pt) { return pt.slice(); }); return; } var dx = lon - st[0], dy = lat - st[1]; sh.pts = orig.map(function (pt) { return [+(pt[0] + dx).toFixed(6), +(pt[1] + dy).toFixed(6)]; }); } };
}


function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
function lum(c) { var h = hex(c); return (0.2126 * h[0] + 0.7152 * h[1] + 0.0722 * h[2]) / 255; }
function ramp(stops, t) {
  t = Math.max(0, Math.min(1, t)); var n = stops.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, a = hex(stops[i]), b = hex(stops[i + 1]);
  return '#' + [0, 1, 2].map(function (k) { return ('0' + Math.round(a[k] + (b[k] - a[k]) * f).toString(16)).slice(-2); }).join('');
}
function tw(text, size, weight) {
  if (!mctx) { try { mctx = document.createElement('canvas').getContext('2d'); } catch (e) { mctx = 0; } }
  if (!mctx) return String(text).length * size * 0.55;
  mctx.font = (weight || 400) + ' ' + size + 'px Roobert, Arial, sans-serif'; return mctx.measureText(text).width;
}
function wrap(text, size, weight, maxW) {
  var out = []; String(text).split('\n').forEach(function (par) {
    var words = par.split(/\s+/), line = '';
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (line && tw(t, size, weight) > maxW) { out.push(line); line = w; } else line = t; });
    out.push(line);
  }); return out;
}
function tblock(lines, x, y, size, weight, fill, lh, extra) {
  return '<text x="' + x + '" font-size="' + size + '" font-weight="' + weight + '" fill="' + fill + '"' + (extra || '') + '>' + lines.map(function (l, i) { return '<tspan x="' + x + '" y="' + (y + size * 0.84 + i * size * lh).toFixed(1) + '">' + esc(l) + '</tspan>'; }).join('') + '</text>';
}
function parseNum(s) {
  if (typeof s === 'number') return s; if (s == null) return NaN;
  s = String(s).replace(/[\s%€ ]/g, ''); if (!s || !/^-?[\d.,]+$/.test(s)) return NaN;
  if (s.indexOf(',') > -1) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s);
}
function fmt(v, cfg, bare) {
  var d = cfg.data || {}, dec = d.dec == null ? 0 : +d.dec, s;
  try { s = v.toLocaleString('nl-NL', { minimumFractionDigits: dec, maximumFractionDigits: dec }); } catch (e) { s = v.toFixed(dec).replace('.', ','); }
  return bare ? s : (d.pre || '') + s + (d.suf || '');
}
function decode(f) {
  if (f._r) return f; var bb = [1e9, 1e9, -1e9, -1e9];
  f._r = f.g.map(function (poly) { return poly.map(function (flat) { return dline(flat, bb); }); }); f._b = bb; return f;
}
function dline(flat, bb) {
  var a = new Array(flat.length), x = 0, y = 0;
  for (var i = 0; i < flat.length; i += 2) { x += flat[i]; y += flat[i + 1]; a[i] = x / 1e4; a[i + 1] = y / 1e4; if (bb) { if (a[i] < bb[0]) bb[0] = a[i]; if (a[i] > bb[2]) bb[2] = a[i]; if (a[i + 1] < bb[1]) bb[1] = a[i + 1]; if (a[i + 1] > bb[3]) bb[3] = a[i + 1]; } }
  return a;
}
/* een rivier of weg: compact opgeslagen (g) of al bijgesneden tot lengte- en breedtegraden (l) */
function lijn(r) { return r.l || r._l || (r._l = dline(r.g)); }
function dpolys(g, store) { if (!store._d) store._d = g.map(function (poly) { return poly.map(function (fl) { return dline(fl); }); }); return store._d; }

/* ---------- data → kleur ---------- */
function rowVal(cfg, c) { var r = cfg.data && cfg.data.rows && cfg.data.rows[c]; return r && r.r != null && String(r.r).trim() !== '' ? String(r.r).trim() : null; }
function buildScale(cfg, feats, T) {
  if (cfg.type === 'locator' || cfg.type === 'street') return null;
  var raw = feats.map(function (f) { return rowVal(cfg, f.c); }), have = raw.filter(function (v) { return v != null; });
  if (!have.length) return null;
  var all = have.map(parseNum), nums = all.filter(function (n) { return !isNaN(n); }), isNum = nums.length >= have.length * 0.7, sc = cfg.scale || {}, missing = have.length < raw.length || (isNum && nums.length < have.length);
  if (!isNum) {
    if (cfg.type === 'symbol') return null;
    var cats = [], cnt = {}; have.forEach(function (v) { if (!(v in cnt)) { cnt[v] = 0; cats.push(v); } cnt[v]++; });
    cats.sort(function (a, b) { return cnt[b] - cnt[a]; });
    var col = {}; cats.forEach(function (c, i) { col[c] = P[(sc.cat && sc.cat[c]) || CATS[i % CATS.length]] || P.blauw; });
    return { kind: 'cat', cats: cats, col: col, missing: missing, color: function (v) { return v == null ? null : col[v]; } };
  }
  var min = Math.min.apply(0, nums), max = Math.max.apply(0, nums);
  if (cfg.type === 'symbol') return { kind: 'sym', min: min, max: max, num: parseNum };
  var R = (RAMPS[sc.ramp] || RAMPS[T.ramp]).s.slice(); if (sc.reverse) R.reverse();
  if (sc.mode === 'cont' || min === max) {
    return { kind: 'cont', min: min, max: max, stops: R, missing: missing, color: function (v) { if (v == null) return null; var n = parseNum(v); return isNaN(n) ? null : ramp(R, max === min ? 0.6 : (n - min) / (max - min)); } };
  }
  var n = Math.max(2, Math.min(8, +sc.n || 5)), e = [], m = sc.method || 'nice', i;
  if (m === 'manual') { e = String(sc.breaks || '').split(/[;\s]+/).map(parseNum).filter(function (b) { return !isNaN(b) && b > min && b < max; }).sort(function (a, b) { return a - b; }); e = [min].concat(e, [max]); }
  else if (m === 'quant') { var s = nums.slice().sort(function (a, b) { return a - b; }); for (i = 0; i <= n; i++) e.push(s[Math.min(s.length - 1, Math.round(i * (s.length - 1) / n))]); e = e.filter(function (v, j) { return j === 0 || v > e[j - 1]; }); }
  else if (m === 'equal') { for (i = 0; i <= n; i++) e.push(min + (max - min) * i / n); }
  else { var rawS = (max - min) / n, p = Math.pow(10, Math.floor(Math.log(rawS) / Math.LN10)), f = rawS / p, st = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p, lo = Math.floor(min / st + 1e-9) * st; for (i = 0; lo + st * i < max - st * 1e-9; i++) e.push(+(lo + st * i).toPrecision(12)); e.push(+(lo + st * i).toPrecision(12)); }
  if (e.length < 2) e = [min, max];
  var k = e.length - 1, cols = []; for (i = 0; i < k; i++) cols.push(ramp(R, k === 1 ? 0.6 : i / (k - 1)));
  return { kind: 'steps', edges: e, cols: cols, missing: missing, cls: function (nv) { for (var j = 0; j < k - 1; j++) if (nv < e[j + 1]) return j; return k - 1; }, color: function (v) { if (v == null) return null; var nv = parseNum(v); return isNaN(nv) ? null : cols[this.cls(nv)]; } };
}
function legend(sc, cfg, T, x, y, maxW) {
  var s = '', h = 0, title = (cfg.text && cfg.text.legend) || '', fs = 11.5, i;
  if (title) { s += tblock([title], x, y, 12.5, 600, T.ink, 1.2); h += 20; }
  var yy = y + h;
  if (sc.kind === 'steps') {
    var k = sc.cols.length, bw = Math.max(26, Math.min(62, (maxW - (sc.missing ? 90 : 0)) / k)), last = -1e9;
    for (i = 0; i < k; i++) s += '<rect x="' + (x + i * bw).toFixed(1) + '" y="' + yy + '" width="' + (bw - 1.5).toFixed(1) + '" height="11" rx="2" fill="' + sc.cols[i] + '"/>';
    for (i = 0; i <= k; i++) { var lab = fmt(sc.edges[i], cfg, i > 0 && i < k), w = tw(lab, fs, 500), cx = x + i * bw - 0.75, lx = i === 0 ? x : i === k ? Math.max(x + k * bw - w - 1.5, last + 6) : cx - w / 2; if (lx < last + 6 && i < k) continue; s += '<text x="' + lx.toFixed(1) + '" y="' + (yy + 25) + '" font-size="' + fs + '" font-weight="500" fill="' + T.mute + '">' + esc(lab) + '</text>'; last = lx + w; }
    if (sc.missing) s += '<rect x="' + (x + k * bw + 14) + '" y="' + yy + '" width="16" height="11" rx="2" fill="' + T.nodata + '" stroke="' + T.ctxLine + '"/><text x="' + (x + k * bw + 36) + '" y="' + (yy + 10) + '" font-size="' + fs + '" fill="' + T.mute + '">geen data</text>';
    h += 30;
  } else if (sc.kind === 'cont') {
    var gw = Math.min(260, maxW), id = 'lg' + (++UID);
    s += '<defs><linearGradient id="' + id + '">' + sc.stops.map(function (c, j) { return '<stop offset="' + (j / (sc.stops.length - 1)) + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient></defs><rect x="' + x + '" y="' + yy + '" width="' + gw + '" height="11" rx="2" fill="url(#' + id + ')"/>';
    s += '<text x="' + x + '" y="' + (yy + 25) + '" font-size="' + fs + '" font-weight="500" fill="' + T.mute + '">' + esc(fmt(sc.min, cfg)) + '</text><text x="' + (x + gw) + '" y="' + (yy + 25) + '" text-anchor="end" font-size="' + fs + '" font-weight="500" fill="' + T.mute + '">' + esc(fmt(sc.max, cfg)) + '</text>';
    h += 30;
  } else if (sc.kind === 'cat') {
    var cx2 = x, row = 0; sc.cats.concat(sc.missing ? ['\u0000'] : []).forEach(function (c) {
      var lab = c === '\u0000' ? 'geen data' : c, w = 20 + tw(lab, 12.5, 500) + 16; if (cx2 + w > x + maxW && cx2 > x) { cx2 = x; row++; }
      s += '<rect x="' + cx2.toFixed(1) + '" y="' + (yy + row * 20) + '" width="13" height="13" rx="3" fill="' + (c === '\u0000' ? T.nodata : sc.col[c]) + '"/><text x="' + (cx2 + 19).toFixed(1) + '" y="' + (yy + row * 20 + 11) + '" font-size="12.5" font-weight="500" fill="' + T.ink + '">' + esc(lab) + '</text>'; cx2 += w;
    }); h += (row + 1) * 20;
  } else if (sc.kind === 'sym') {
    var maxR = (cfg.symbol && +cfg.symbol.max) || 30, col = P[(cfg.symbol && cfg.symbol.color) || T.sym], rs = [sc.max, sc.max / 4].map(function (v) { return { v: v, r: Math.max(2, Math.sqrt(Math.max(0, v) / Math.max(1e-9, sc.max)) * maxR * 0.6) }; }), cx3 = x;
    rs.forEach(function (o) { s += '<circle cx="' + (cx3 + o.r).toFixed(1) + '" cy="' + (yy + rs[0].r).toFixed(1) + '" r="' + o.r.toFixed(1) + '" fill="' + col + '" fill-opacity=".8"' + (col === T.bg ? ' stroke="' + T.ink + '" stroke-width="1.5"' : '') + '/><text x="' + (cx3 + o.r * 2 + 6).toFixed(1) + '" y="' + (yy + rs[0].r + 4).toFixed(1) + '" font-size="' + fs + '" font-weight="500" fill="' + T.mute + '">' + esc(fmt(o.v, cfg)) + '</text>'; cx3 += o.r * 2 + 6 + tw(fmt(o.v, cfg), fs, 500) + 18; });
    h += rs[0].r * 2 + 4;
  }
  return { svg: s, h: h };
}

/* ---------- compositie ---------- */
function compose(cfg, pack, W, H, o) {
  o = o || {}; var T = themeOf(cfg), uid = 'rk' + (++UID), small = W < 500, show = cfg.show || {}, tx = cfg.text || {};
  var pad = small ? 16 : 26, y = pad, hs = '', fs, lines, view = o.view || { k: 1, x: 0, y: 0 };
  var focus = pack.focus.map(decode);
  var side = !!H && W / H >= 1.5 && W >= 700, colW = side ? Math.round(W * 0.4) : W, txW = side ? colW - pad - 8 : W - 2 * pad; if (side) y = pad + 6;
  if (tx.title) { fs = small ? 21 : W < 760 ? 25 : 29; lines = wrap(tx.title, fs, 700, txW); hs += tblock(lines, pad, y, fs, 700, T.tBlue && tx.titleColor === 'blauw' ? P.blauw : T.ink, 1.16); y += lines.length * fs * 1.16 + (small ? 5 : 7); }
  if (tx.sub) { fs = small ? 14 : 15.5; lines = wrap(tx.sub, fs, 400, Math.min(txW, 700)); hs += tblock(lines, pad, y, fs, 400, T.mute, 1.4); y += lines.length * fs * 1.4 + 2; }
  var sc = buildScale(cfg, focus, T);
  if (sc && show.legend !== false) { var lg = legend(sc, cfg, T, pad, y + 8, txW); hs += lg.svg; y += 8 + lg.h; }
  if (y > pad) y += small ? 6 : 10;
  // voet
  var src = []; if (tx.source) src.push(/^bron/i.test(tx.source) ? tx.source : 'Bron: ' + tx.source); if (tx.credit) src.push(tx.credit); 
  /* verplicht en daarom geen instelling: de grenzen komen uit de CBS-gebiedsindelingen (CC BY 4.0, CBS en Kadaster), de straatkaart uit OpenStreetMap */
  if (!o.kaal) src.push(cfg.type === 'street' ? 'Kaartdata © OpenStreetMap' : 'Kaartdata: CBS/Kadaster');
  var logoOn = show.logo !== false && o.logo, lh = small ? 19 : 23, lw = lh * 2000 / 691, fw = side ? txW : W - 2 * pad - (logoOn ? lw + 18 : 0);
  var fl = src.length ? wrap(src.join('  ·  '), 11.5, 400, fw) : []; if (tx.note) fl = fl.concat(wrap(tx.note, 11.5, 400, fw));
  var fth = Math.max(fl.length * 16, logoOn ? lh : 0), fh = fth ? fth + (small ? 12 : 14) + pad * 0.8 : pad * 0.5;
  // kaartvlak
  var bb = [1e9, 1e9, -1e9, -1e9], A = animState(cfg, o.t, o.live), mk = (cfg.markers || []).filter(vis1).filter(function (m) { return o.slot || (m.lon > -0.5 && m.lon < 11.5 && m.lat > 49 && m.lat < 55.6); });
  function ext(x, yv) { if (x < bb[0]) bb[0] = x; if (x > bb[2]) bb[2] = x; if (yv < bb[1]) bb[1] = yv; if (yv > bb[3]) bb[3] = yv; }
  if (cfg.zoomMarkers && mk.length) { mk.forEach(function (m) { ext(m.lon, m.lat); }); var ms = 0.11; if (bb[2] - bb[0] < ms * 2) { var c1 = (bb[0] + bb[2]) / 2; bb[0] = c1 - ms; bb[2] = c1 + ms; } if (bb[3] - bb[1] < ms * 1.2) { var c2 = (bb[1] + bb[3]) / 2; bb[1] = c2 - ms * 0.6; bb[3] = c2 + ms * 0.6; } var gx = (bb[2] - bb[0]) * 0.18, gy = (bb[3] - bb[1]) * 0.18; bb[0] -= gx; bb[2] += gx; bb[1] -= gy; bb[3] += gy; }
  else { focus.forEach(function (f) { ext(f._b[0], f._b[1]); ext(f._b[2], f._b[3]); }); mk.forEach(function (m) { ext(m.lon, m.lat); }); }
  if (pack.bbox && !(cfg.zoomMarkers && mk.length)) bb = pack.bbox.slice();
  if (bb[0] > bb[2]) bb = [5.7, 52.1, 7.1, 52.9];
  var lat0 = (bb[1] + bb[3]) / 2, kx = Math.cos(lat0 * Math.PI / 180), bw = (bb[2] - bb[0]) * kx, bh = bb[3] - bb[1], mp = small ? 16 : 26;
  var mx = 0, my = y, mw = W, mh;
  if (side) { mx = colW; my = 0; mw = W - colW; mh = H; } else if (H) mh = Math.max(120, H - y - fh); else if (o.slot) mh = small ? Math.round(W * 1.05) : Math.round(Math.max(360, Math.min(620, W * 0.66))); else mh = Math.max(small ? 250 : 320, Math.min(small ? W * 1.2 : Math.min(660, W * 0.72), (W - 2 * mp) * bh / bw + 2 * mp));
  var s0 = Math.min((mw - 2 * mp) / bw, (mh - 2 * mp - (mk.length ? 14 : 0)) / bh), s = s0 * view.k, cxl = (bb[0] + bb[2]) / 2, ox = mx + mw / 2 + view.x, oy = my + mh / 2 + (mk.length ? 7 : 0) + view.y;
  var cyl = lat0;
  if (A.TL && pack.camFrom && A.TL.cam[1] > A.TL.cam[0]) {
    var cf = pack.camFrom, sS = Math.min((mw - 2 * mp) / ((cf[2] - cf[0]) * kx), (mh - 2 * mp) / (cf[3] - cf[1]));
    if (Math.abs(sS - s0) > s0 * 1e-4) { var scN = sS * Math.pow(s0 / sS, eio(A.pr(A.TL.cam))), cu = (1 / scN - 1 / s0) / (1 / sS - 1 / s0); cxl += ((cf[0] + cf[2]) / 2 - cxl) * cu; cyl += ((cf[1] + cf[3]) / 2 - cyl) * cu; s = scN * view.k; }
  }
  function X(lon) { return ox + (lon - cxl) * kx * s; } function Y(lat) { return oy - (lat - cyl) * s; }
  function toLL(px, py) { return [cxl + (px - ox) / (kx * s), cyl - (py - oy) / s]; }
  if (o.proj) { var pj = o.proj([mx, my, mw, mh]); X = pj.X; Y = pj.Y; toLL = pj.toLL; }
  function ring(a) { var d = 'M'; for (var i = 0; i < a.length; i += 2) d += (i ? 'L' : '') + X(a[i]).toFixed(1) + ' ' + Y(a[i + 1]).toFixed(1); return d; }
  function pathOf(polys) { return polys.map(function (p) { return p.map(function (r) { return ring(r) + 'Z'; }).join(''); }).join(''); }
  function vis(b) { return X(b[2]) > mx && X(b[0]) < mx + mw && Y(b[1]) > my && Y(b[3]) < my + mh; }
  var g = '', boxes = [], labels = '';
  if (side && logoOn && !o.slot) boxes.push([W - pad - lw - 10, H - pad - lh - 10, W, H]);
  var insetOn = !o.slot && show.inset && pack.nl && (bb[2] - bb[0]) < 3, iw = small ? 58 : 76, ix = mx + (small ? 12 : 18), iy = my + mh - iw * 1.36 - (small ? 10 : 16);
  if (insetOn) boxes.push([ix - 4, iy - 4, ix + iw + 6, iy + iw * 1.36 + 4]);
  var furn = '';
  function free(b) { if (b[0] < mx + 4 || b[2] > mx + mw - 4 || b[1] < my + 4 || b[3] > my + mh - 4) return false; for (var i = 0; i < boxes.length; i++) { var c = boxes[i]; if (b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) return false; } return true; }
  // omgeving
  var ctxOn = show.context !== false && pack.sea && !o.slot, clr = !!T.clear, cl = clr && o.solid ? T.ctxSolid : T.ctxLine, cop = clr && !o.solid ? ' stroke-opacity="' + T.ctxOp + '"' : '', softOn = ctxOn && show.fade !== false && !o.solid;
  if (ctxOn) {
    if (!clr) g += '<rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" fill="' + T.ctx + '"/>';
    if (!clr) g += '<path d="' + pathOf(dpolys(pack.sea, pack._sea || (pack._sea = {}))) + '" fill="' + T.bg + '"/>';
    var cd = ''; (pack.ctx || []).forEach(function (f) { decode(f); if (vis(f._b)) cd += pathOf(f._r); });
    if (cd) g += '<path d="' + cd + '" fill="none" stroke="' + cl + '"' + cop + ' stroke-width=".8" stroke-linejoin="round"/>';
    if (pack.bord) g += '<path d="' + (pack._bord || (pack._bord = pack.bord.map(function (l) { return dline(l); }))).map(ring).join('') + '" fill="none" stroke="' + cl + '"' + cop + ' stroke-width="1.2" stroke-dasharray="4 3"/>';
  }
  // gebieden
  var hl = (cfg.hl && cfg.hl.codes) || [], hk = (cfg.hl && cfg.hl.color) || 'blauw', hlc = (!clr && P[hk] === T.bg) || P[hk] === T.area ? T.accent : P[hk] || T.accent, thin = focus.length > 120, areaFill = {}, ad = '', ids = [];
  var rvD = show.rivers && pack.rivers ? pack.rivers.map(function (r) { return ring(lijn(r)); }).join('') : '', rdOn = !!(show.roads && pack.roads);
  var dual = !o.slot && (rvD || rdOn) && !!(T.aRoad || T.aRiver), refs = dual || (T.edge && ctxOn);
  var stS = o.slot ? streetSurface(T) : null;
  function featAt(lon, lat) { for (var i = 0; i < focus.length; i++) { var f = focus[i], b = f._b; if (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3]) continue; if (inPolys(f._r, lon, lat)) return f; } return null; }
  /* welke kleuren horen bij deze plek: in het gebied of in de omgeving */
  function at(lon, lat) { if (stS) return stS; var f = featAt(lon, lat); return surface(T, f ? areaFill[f.c] || T.area : ctxOn ? T.ctx : T.bg); }
  function atPx(px, py) { var q = toLL(px, py); return at(q[0], q[1]); } at.px = atPx;
  var rank = null;
  if (A.TL && A.TL.areas) { rank = {}; var ord = focus.map(function (f) { var nv = parseNum(rowVal(cfg, f.c)); return { c: f.c, v: isNaN(nv) ? f.x[0] : nv }; }).sort(function (a, b) { return a.v - b.v; }); ord.forEach(function (q, i) { rank[q.c] = ord.length > 1 ? i / (ord.length - 1) : 0; }); }
  function ap(c) { if (!rank) return 1; var w = A.TL.areas, sp = w[1] - w[0], a0 = w[0] + rank[c] * sp * 0.6; return c01((A.t - a0) / Math.max(0.01, sp * 0.4)); }
  focus.forEach(function (f) {
    if (!vis(f._b)) return; var fill = T.area;
    if (cfg.type === 'choro' && sc) fill = sc.color(rowVal(cfg, f.c)) || T.nodata;
    if (hl.indexOf(f.c) > -1) fill = hlc; areaFill[f.c] = fill;
    if (rank && fill !== T.area) fill = ramp([T.area, fill], eout(ap(f.c)));
    if (refs) ids.push(uid + 'a' + ids.length);
    ad += '<path class="rk-a"' + (refs ? ' id="' + ids[ids.length - 1] + '"' : '') + ' data-c="' + f.c + '" d="' + pathOf(f._r) + '" fill="' + fill + '"/>';
  });
  var uses = ids.map(function (id) { return '<use href="#' + id + '"/>'; }).join('');
  if (T.edge && ctxOn && uses) g += '<g stroke="' + T.edge + '" stroke-width="' + (thin ? 2 : 2.6) + '" stroke-linejoin="round" pointer-events="none">' + uses + '</g>';
  g += '<g stroke="' + (cfg.type === 'choro' && sc && T.cLine ? T.cLine : T.line) + '" stroke-width="' + (thin ? 0.5 : 1) + '" stroke-linejoin="round">' + ad + '</g><path class="rk-hl" d="" fill="none" stroke="' + surface(T, T.area).ink + '" stroke-width="2" stroke-linejoin="round" pointer-events="none"/>';
  /* rivieren en wegen: in de omgeving en in het gebied elk in een kleur die daar zichtbaar is */
  function lijnen(rc, dc) {
    var q = ''; if (rvD) q += '<path d="' + rvD + '" fill="none" stroke="' + rc + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>';
    if (rdOn) [2, 1].forEach(function (t) { q += '<path d="' + pack.roads.filter(function (r) { return r.t === t; }).map(function (r) { return ring(lijn(r)); }).join('') + '" fill="none" stroke="' + dc + '" stroke-width="' + (t === 1 ? 1.5 : 0.9) + '" stroke-linejoin="round" pointer-events="none"/>'; });
    return q;
  }
  if (rvD || rdOn) { g += lijnen(T.river, T.road); if (dual && uses) g += '<g clip-path="url(#' + uid + 'ca)">' + lijnen(T.aRiver || T.river, T.aRoad || T.road) + '</g>'; }
  if (!o.slot || o.proj) furn = furniture(cfg, atPx, X, [mx, my, mw, mh], o.proj ? toLL(mx + mw / 2, my + mh / 2)[1] : cyl, boxes, insetOn ? iw + 24 : 0, ctxOn && !side ? 14 : 0);
  // vormen en markers: markers reserveren eerst hun ruimte
  var drawOv = !o.slot || o.proj, shSvg = drawOv ? drawShapes(cfg.shapes, X, Y, at, { edit: o.edit, sel: o.sel, A: A }) : '', mkSvg = drawOv ? drawMarkers(mk, X, Y, at, boxes, free, [mx, my, mw, mh], A, cfg.icons) : '';
  // symbolen
  var symSvg = '';
  if (sc && sc.kind === 'sym') {
    var maxR = ((cfg.symbol && +cfg.symbol.max) || 30) * (small ? 0.75 : 1) * Math.sqrt(view.k), scol = P[(cfg.symbol && cfg.symbol.color) || T.sym];
    focus.map(function (f) { return { f: f, v: parseNum(rowVal(cfg, f.c)) }; }).filter(function (d) { return !isNaN(d.v) && d.v > 0; }).sort(function (a, b) { return b.v - a.v; }).forEach(function (d) {
      var sy = ap(d.f.c); if (sy <= 0) return;
      symSvg += '<circle class="rk-a" data-c="' + d.f.c + '" cx="' + X(d.f.x[0]).toFixed(1) + '" cy="' + Y(d.f.x[1]).toFixed(1) + '" r="' + (Math.max(2, Math.sqrt(d.v / sc.max) * maxR) * (sy < 1 ? Math.max(0.05, eback(sy)) : 1)).toFixed(1) + '" fill="' + scol + '" fill-opacity=".8" stroke="' + T.area + '" stroke-width="1"/>';
    });
  }
  /* plaatsnamen. Zelf gekozen plaatsen gaan vóór gebiedsnamen en krijgen acht plekken rond de stip; de automatische namen vullen op wat vrij is */
  var eigen = typeof show.places === 'string', missed = [], used = {};
  function plaatsen() {
    if (!(A.la > 0 && show.places && pack.places)) return;
    var maxN = eigen ? 1e3 : Math.min(34, Math.round(mw * mh / 8500)), n = 0, focusCodes = null, todo = [], fz = eigen ? (small ? 11.5 : 13) : 11, q = fz / 11;
    if (!ctxOn) { focusCodes = {}; focus.forEach(function (f) { focusCodes[f.p && f.c.indexOf('WK') === 0 ? f.p : f.c] = 1; }); }
    pack.places.forEach(function (pl) {
      var ppx = X(pl[1]), ppy = Y(pl[2]), uit = ppx < mx + 6 || ppx > mx + mw - 6 || ppy < my + 6 || ppy > my + mh - 6;
      if (uit || (focusCodes && !focusCodes[pl[4]] && !featAt(pl[1], pl[2]))) { if (eigen && (!uit || view.k <= 1)) missed.push([pl[0], 'uit']); return; }
      if (eigen && mk.some(function (m) { return m.label !== false && String(m.name || '').toLowerCase() === pl[0].toLowerCase(); })) return;
      todo.push([pl, ppx, ppy]); if (eigen) boxes.push([ppx - 3, ppy - 3, ppx + 3, ppy + 3]);
    });
    /* een plek naast de stip. De naam mag niet over een grens lopen naar een vlak waar de tekstkleur niet past */
    function zoek(d) {
      var px = d[1], py = d[2], pw = tw(d[0][0], fz, eigen ? 600 : 500), ink = at(d[0][1], d[0][2]).ink, up = 8 * q, dn = 6 * q, h = up + dn, r = null;
      var plek = [[px + 5, py - up, px + 7 + pw, py + dn], [px - 7 - pw, py - up, px - 5, py + dn]];
      if (eigen) plek.push([px - pw / 2 - 1, py - 5 - h, px + pw / 2 + 1, py - 5], [px - pw / 2 - 1, py + 5, px + pw / 2 + 1, py + 5 + h], [px + 3, py - 3 - h, px + 5 + pw, py - 3], [px + 3, py + 3, px + 5 + pw, py + 3 + h], [px - 5 - pw, py - 3 - h, px - 3, py - 3], [px - 5 - pw, py + 3, px - 3, py + 3 + h]);
      plek.forEach(function (b) { if (!r && free(b) && atPx(b[0] < px ? b[0] + 1 : b[2] - 1, eigen ? (b[1] + b[3]) / 2 : py).ink === ink) r = b; });
      if (!r && eigen) plek.forEach(function (b) { if (!r && free(b)) r = b; });
      return r;
    }
    function naam(d, b) {
      var ps = at(d[0][1], d[0][2]); used[d[0][0].toLowerCase()] = 1;
      labels += '<circle cx="' + d[1].toFixed(1) + '" cy="' + d[2].toFixed(1) + '" r="' + (eigen ? 2.8 : 2.3) + '" fill="' + ps.ink + '" stroke="' + ps.bg + '" stroke-width="1"/><text x="' + b[0].toFixed(1) + '" y="' + (b[1] + 11.8 * q).toFixed(1) + '" font-size="' + fz + '" font-weight="' + (eigen ? 600 : 500) + '" fill="' + ps.ink + '" stroke="' + ps.bg + '" stroke-width="' + (eigen ? 3 : 2.5) + '" stroke-linejoin="round" paint-order="stroke"' + (eigen ? '' : ' opacity=".9"') + '>' + esc(d[0][0]) + '</text>';
    }
    if (!eigen) {
      todo.forEach(function (d) {
        if (n >= maxN || used[d[0][0].toLowerCase()]) return; var b = zoek(d), stip = [d[1] - 3, d[2] - 3, d[1] + 3, d[2] + 3];
        if (b && free(stip)) { boxes.push(b, stip); n++; naam(d, b); }
      });
      return;
    }
    /* gekozen plaatsen moeten er allemaal op: past er een niet, dan begint de volgende poging met die plaats */
    var vrij = boxes.length, beste = null;
    for (var poging = 0; poging < 12 && !(beste && !beste.mis.length); poging++) {
      var op = [], mis = []; boxes.length = vrij;
      todo.forEach(function (d) { var b = zoek(d); if (b) { boxes.push(b); op.push([d, b]); } else mis.push(d); });
      if (!beste || mis.length < beste.mis.length) beste = { op: op, mis: mis };
      todo = mis.concat(todo.filter(function (d) { return mis.indexOf(d) < 0; }));
    }
    boxes.length = vrij; beste.op.forEach(function (d) { boxes.push(d[1]); naam(d[0], d[1]); }); beste.mis.forEach(function (d) { missed.push([d[0][0], 'vol']); });
  }
  if (eigen) plaatsen();
  // gebiedslabels
  var al = show.areaLabels || 'auto', lfs = small ? 10 : 11.5;
  if (A.la > 0 && (al !== 'none' || show.valueLabels || hl.length)) {
    focus.slice().sort(function (a, b) { return (hl.indexOf(b.c) > -1) - (hl.indexOf(a.c) > -1) || (b._b[2] - b._b[0]) * (b._b[3] - b._b[1]) - (a._b[2] - a._b[0]) * (a._b[3] - a._b[1]); }).forEach(function (f) {
      var isHl = hl.indexOf(f.c) > -1; if (al === 'none' && !show.valueLabels && !isHl) return;
      var name = f.n.replace(/ \(.*\)$/, ''), v = rowVal(cfg, f.c), nv = parseNum(v), vl = show.valueLabels && v != null ? (isNaN(nv) ? v : fmt(nv, cfg)) : '', px = X(f.x[0]), py = Y(f.x[1]);
      var l1 = (al === 'none' && !isHl) || (eigen && used[name.toLowerCase()]) ? '' : name, w = Math.max(l1 ? tw(l1, lfs, 600) : 0, vl ? tw(vl, lfs + 1, 700) : 0), hh = (l1 ? lfs + 2 : 0) + (vl ? lfs + 3 : 0);
      if (!w) return; var aw = (X(f._b[2]) - X(f._b[0]));
      if (al === 'auto' && !isHl && w > aw * 0.86) { if (!vl) return; l1 = ''; w = tw(vl, lfs + 1, 700); hh = lfs + 3; if (w > aw * 0.9) return; }
      var b = [px - w / 2 - 2, py - hh / 2 - 1, px + w / 2 + 2, py + hh / 2 + 1]; if (!free(b)) return; boxes.push(b);
      var onSym = sc && sc.kind === 'sym', fill = areaFill[f.c] || T.area, tc = lum(fill) > 0.55 ? P.donker : '#FFFFFF', halo = ' stroke="' + fill + '" stroke-width="' + (onSym ? 3 : 2.5) + '" stroke-linejoin="round" paint-order="stroke"', yy = py - hh / 2;
      if (l1) { labels += '<text x="' + px.toFixed(1) + '" y="' + (yy + lfs).toFixed(1) + '" text-anchor="middle" font-size="' + lfs + '" font-weight="600" fill="' + tc + '"' + halo + '>' + esc(l1) + '</text>'; yy += lfs + 2; used[name.toLowerCase()] = 1; }
      if (vl) labels += '<text x="' + px.toFixed(1) + '" y="' + (yy + lfs + 0.5).toFixed(1) + '" text-anchor="middle" font-size="' + (lfs + 1) + '" font-weight="700" fill="' + tc + '"' + halo + '>' + esc(vl) + '</text>';
    });
  }
  if (!eigen) plaatsen();
  // omgevingslabels
  if (A.la > 0 && ctxOn && pack.ctxLabels) pack.ctxLabels.forEach(function (c) {
    var px = X(c[1]), py = Y(c[2]), w = tw(c[0], 11, 500) * 1.12, b = [px - w / 2, py - 8, px + w / 2, py + 6]; if (!free(b)) return; boxes.push(b);
    labels += '<text x="' + px.toFixed(1) + '" y="' + (py + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="500" letter-spacing=".6" fill="' + (c[0] === 'Noordzee' ? T.mute : at(c[1], c[2]).mute) + '" opacity=".8">' + esc(c[0]) + '</text>';
  });
  // overzichtskaartje
  var inset = '';
  if (insetOn) {
    var nl = dpolys(pack.nl, pack._nl || (pack._nl = {})), is = iw / ((7.23 - 3.36) * 0.616);
    var IX = function (lon) { return ix + (lon - 3.36) * 0.616 * is; }, IY = function (lat) { return iy + (53.56 - lat) * is; };
    var ir = function (a) { var d = 'M'; for (var i = 0; i < a.length; i += 2) d += (i ? 'L' : '') + IX(a[i]).toFixed(1) + ' ' + IY(a[i + 1]).toFixed(1); return d + 'Z'; };
    inset = '<g pointer-events="none"><path d="' + nl.map(function (p) { return p.map(ir).join(''); }).join('') + '" fill="' + (T.inset || '#C9D6EE') + '" stroke="' + (clr ? 'none' : ctxOn ? T.ctx : T.bg) + '" stroke-width="2.5" paint-order="stroke"/><rect x="' + IX(bb[0]).toFixed(1) + '" y="' + IY(bb[3]).toFixed(1) + '" width="' + Math.max(5, IX(bb[2]) - IX(bb[0])).toFixed(1) + '" height="' + Math.max(5, IY(bb[1]) - IY(bb[3])).toFixed(1) + '" rx="2" fill="' + T.accent + '" fill-opacity=".3" stroke="' + T.accent + '" stroke-width="1.5"/></g>';
  }
  /* zachte randen: normaal een verloop in de achtergrondkleur eroverheen, bij transparant een masker zodat de randen echt doorzichtig worden */
  var soft = clr && softOn, sq = soft ? (side ? 44 / mw : 22 / mh) : 0, sm = soft ? '<linearGradient id="' + uid + 'mg"' + (side ? '' : ' x2="0" y2="1"') + '><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="' + sq.toFixed(4) + '" stop-color="#fff"/>' + (side ? '' : '<stop offset="' + (1 - sq).toFixed(4) + '" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>') + '</linearGradient><mask id="' + uid + 'm" maskUnits="userSpaceOnUse" x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '"><rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" fill="url(#' + uid + 'mg)"/></mask>' : '';
  if (clr && o.solid) labels = labels.replace(/ opacity="\.[89]"/g, '');
  var fade = clr || !softOn ? '' : side ? '<rect x="' + mx + '" y="0" width="44" height="' + H + '" fill="url(#' + uid + 'f3)" pointer-events="none"/>' : '<rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="22" fill="url(#' + uid + 'f1)" pointer-events="none"/><rect x="' + mx + '" y="' + (my + mh - 22) + '" width="' + mw + '" height="22" fill="url(#' + uid + 'f2)" pointer-events="none"/>';
  var totalH = H || Math.round(y + mh + fh), fy = my + mh + (small ? 12 : 14), ft = '';
  if (side) { if (fl.length) ft += tblock(fl, pad, H - pad - fl.length * 16 + 3, 11.5, 400, T.mute, 1.39); if (logoOn) ft += '<image href="' + (o.logo[o.slot || atPx(W - pad - lw / 2, H - pad - lh / 2).clear ? T.logo : lum(atPx(W - pad - lw / 2, H - pad - lh / 2).bg) > 0.55 ? 'blue' : 'white'] || o.logo[T.logo]) + '" x="' + (o.slot ? pad : W - pad - lw).toFixed(1) + '" y="' + (o.slot ? H - pad - fl.length * 16 - lh - 12 : H - pad - lh + 2).toFixed(1) + '" width="' + lw.toFixed(1) + '" height="' + lh + '"/>'; logoOn = false; }
  else if (fl.length) ft += tblock(fl, pad, fy + (fth - fl.length * 16) / 2, 11.5, 400, T.mute, 1.39);
  if (logoOn) ft += '<image href="' + o.logo[T.logo] + '" x="' + (W - pad - lw).toFixed(1) + '" y="' + (fy + (fth - lh) / 2).toFixed(1) + '" width="' + lw.toFixed(1) + '" height="' + lh + '"><title>RTV Oost</title></image>';
  var px2 = o.px || 1, alt = tx.alt || [tx.title, tx.sub].filter(Boolean).join('. ') || 'Kaart van RTV Oost';
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + totalH + '"' + (o.px ? ' width="' + Math.round(W * px2) + '" height="' + Math.round(totalH * px2) + '"' : '') + ' role="img" aria-label="' + esc(alt) + '" font-family="Roobert, Arial, Helvetica, sans-serif">' +
    '<defs>' + (o.fontsCss ? '<style>' + o.fontsCss + '</style>' : '') + '<clipPath id="' + uid + 'c"><rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '"/></clipPath>' + (dual && uses ? '<clipPath id="' + uid + 'ca">' + uses + '</clipPath>' : '') +
    '<linearGradient id="' + uid + 'f1" x2="0" y2="1"><stop offset="0" stop-color="' + T.bg + '"/><stop offset="1" stop-color="' + T.bg + '" stop-opacity="0"/></linearGradient><linearGradient id="' + uid + 'f3"><stop offset="0" stop-color="' + T.bg + '"/><stop offset="1" stop-color="' + T.bg + '" stop-opacity="0"/></linearGradient><linearGradient id="' + uid + 'f2" x2="0" y2="1"><stop offset="0" stop-color="' + T.bg + '" stop-opacity="0"/><stop offset="1" stop-color="' + T.bg + '"/></linearGradient>' + sm + '</defs>' +
    (o.slot ? (clr ? '' : side ? '<rect width="' + mx + '" height="' + totalH + '" fill="' + T.bg + '"/>' : '<rect width="' + W + '" height="' + my + '" fill="' + T.bg + '"/><rect y="' + (my + mh) + '" width="' + W + '" height="' + (totalH - my - mh) + '" fill="' + T.bg + '"/>') + (o.slotImg ? '<image href="' + o.slotImg + '" x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" preserveAspectRatio="none"/>' : o.slotFill ? '<rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" fill="' + o.slotFill + '"/>' : '') : clr ? '' : '<rect width="' + W + '" height="' + totalH + '" fill="' + T.bg + '"/>') +
    '<g class="rk-map" clip-path="url(#' + uid + 'c)">' + (o.slot || (clr && !o.live) ? '' : '<rect class="rk-bg" x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '"' + (clr ? ' fill="none" pointer-events="all"' : ' fill="' + T.bg + '"') + '/>') + (soft ? '<g mask="url(#' + uid + 'm)">' : '') + g + symSvg + (A.la > 0 ? '<g' + (A.la < 1 ? ' opacity="' + A.la.toFixed(2) + '"' : '') + '>' + labels.replace(/<text /g, '<text pointer-events="none" ') + '</g>' : '') + (soft ? '</g>' : '') + fade + (A.la > 0 ? inset : '') + shSvg + mkSvg + furn + '</g>' + hs + ft + '</svg>';
  return { svg: svg, missed: missed, h: totalH, w: W, map: [mx, my, mw, mh], toLL: toLL, X: X, Y: Y, scale: sc, theme: T };
}

/* ---------- interactief ---------- */
var CSS = '.rk-w{position:relative;font-family:Roobert,Arial,Helvetica,sans-serif;line-height:1.35;-webkit-tap-highlight-color:transparent}.rk-w svg{display:block;width:100%;height:auto;touch-action:pan-y;user-select:none;-webkit-user-select:none}.rk-w .rk-a,.rk-w .rk-m{cursor:pointer}.rk-w .rk-h{cursor:move}.rk-w .rk-hm{cursor:copy}.rk-w .rk-g path,.rk-w .rk-g circle,.rk-w .rk-g text,.rk-w .rk-g image{cursor:pointer}' +
  '.rk-tip{position:absolute;left:0;top:0;pointer-events:none;background:#131720;color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.22);border-radius:10px;padding:9px 12px 10px;font-size:13px;max-width:230px;opacity:0;transition:opacity .12s;z-index:3;box-sizing:border-box}.rk-tip.on{opacity:1}.rk-tip.pin{pointer-events:auto}.rk-tip b{display:block;font-weight:600}.rk-tip .v{display:block;font-size:19px;font-weight:700;line-height:1.2;margin-top:1px}.rk-tip .d{display:block;opacity:.85;margin-top:2px}.rk-tip a{display:inline-block;margin-top:5px;color:#FFAF16;font-weight:600}' +
  '.rk-lt .rk-tip{background:#fff;color:#131720}.rk-lt .rk-tip a{color:#1361FF}' +
  '.rk-z{position:absolute;display:flex;flex-direction:column;gap:6px;z-index:2}.rk-z button{width:34px;height:34px;padding:0;border-radius:999px;border:1px solid rgba(19,23,32,.16);background:#fff;color:#131720;font:600 18px/1 Roobert,Arial,sans-serif;cursor:pointer}.rk-z button:focus-visible{outline:2px solid #FFAF16;outline-offset:2px}.rk-z button[disabled]{opacity:.45;cursor:default}' +
  '.rk-sr{position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
  '@keyframes rkp{0%{transform:scale(.5);opacity:1}100%{transform:scale(1.5);opacity:0}}.rk-w .rk-pulse{animation:rkp 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}@media (prefers-reduced-motion:reduce){.rk-w .rk-pulse{animation:none}}';
function mount(el, cfg, pack, o) {
  o = o || {};
  if (!document.getElementById('rk-css')) { var st = document.createElement('style'); st.id = 'rk-css'; st.textContent = CSS; document.head.appendChild(st); }
  el.innerHTML = '<div class="rk-w"><div class="rk-s"></div><div class="rk-tip" role="status"></div><div class="rk-z"><button type="button" data-z="in" aria-label="Inzoomen">+</button><button type="button" data-z="out" aria-label="Uitzoomen">−</button><button type="button" data-z="play" aria-label="Animatie opnieuw afspelen" title="Opnieuw afspelen">↻</button></div><div class="rk-sr"></div></div>';
  var w = el.firstChild, host = w.firstChild, tip = host.nextSibling, zb = tip.nextSibling, sr = w.lastChild, view = { k: 1, x: 0, y: 0 }, last, raf = 0, pinned = null, drag = null, moved = false, dead = false, animT = null;
  var pl = player(function () { return cfg; }, function (t) { animT = t; render(); });
  function render() {
    raf = 0; if (dead) return; var fx = o.fixed, W = fx ? fx[0] : Math.max(260, Math.round(el.clientWidth || 600));
    last = compose(cfg, pack, W, fx ? fx[1] : null, { view: view, logo: o.logo, edit: o.edit, sel: o.sel, t: animT, live: true });
    host.innerHTML = last.svg; w.className = 'rk-w';
    var zoomOn = (cfg.show || {}).zoom !== false && !fx, r = host.firstChild.getBoundingClientRect(), f = (host.offsetWidth || r.width) / last.w;
    var playOn = !!(o.autoplay && cfg.anim && cfg.anim.on); zb.style.display = zoomOn || playOn ? '' : 'none'; zb.style.right = 12 * f + 'px'; zb.style.top = (last.map[1] * f + 12) + 'px';
    zb.children[0].style.display = zb.children[1].style.display = zoomOn ? '' : 'none'; zb.children[2].style.display = playOn ? '' : 'none';
    zb.children[0].disabled = view.k >= 8; zb.children[1].disabled = view.k <= 1;
    host.firstChild.style.touchAction = view.k > 1 ? 'none' : 'pan-y';
    if (!fx && window.parent !== window) try { window.parent.postMessage({ rtvOostKaart: 1, id: cfg.id, h: Math.ceil(r.height) }, '*'); } catch (e) {}
    if (o.onRender) o.onRender(last);
  }
  function sched() { if (!raf) raf = requestAnimationFrame(render); }
  function pt(e) { var svg = host.firstChild, r = svg.getBoundingClientRect(), f = last.w / r.width; return [(e.clientX - r.left) * f, (e.clientY - r.top) * f, r]; }
  function clampView() { var m = last.map, lx = (view.k - 1) * m[2] / 2 + 40 * (view.k > 1), ly = (view.k - 1) * m[3] / 2 + 40 * (view.k > 1); view.x = Math.max(-lx, Math.min(lx, view.x)); view.y = Math.max(-ly, Math.min(ly, view.y)); }
  function hideTip() { tip.className = 'rk-tip'; pinned = null; var h = host.querySelector('.rk-hl'); if (h) h.setAttribute('d', ''); }
  function showTip(t, e, pin) {
    var html = '', c = t.getAttribute('data-c'), mid = t.getAttribute('data-m'), hlp = host.querySelector('.rk-hl');
    if (c) {
      var f = pack.focus.filter(function (x) { return x.c === c; })[0]; if (!f) return; var v = rowVal(cfg, c), nv = parseNum(v), row = (cfg.data && cfg.data.rows && cfg.data.rows[c]) || {};
      html = '<b>' + esc(f.n.replace(/ \(.*\)$/, '')) + '</b>' + (cfg.type !== 'locator' && v != null ? '<span class="v">' + esc(isNaN(nv) ? v : fmt(nv, cfg)) + '</span>' : cfg.type !== 'locator' && last.scale ? '<span class="d">geen data</span>' : '') + (row.t ? '<span class="d">' + esc(row.t) + '</span>' : '');
      if (hlp) hlp.setAttribute('d', t.tagName === 'path' ? t.getAttribute('d') : '');
    } else if (mid) {
      var m = (cfg.markers || []).filter(function (x) { return x.id === mid; })[0]; if (!m) return;
      html = '<b>' + esc(m.name || 'Locatie') + '</b>' + (m.desc ? '<span class="d">' + esc(m.desc) + '</span>' : '') + (m.url && /^https?:\/\//i.test(m.url) ? '<a href="' + esc(m.url) + '" target="_blank" rel="noopener">Lees meer →</a>' : '');
      if (hlp) hlp.setAttribute('d', '');
    }
    tip.innerHTML = html; tip.className = 'rk-tip on' + (pin ? ' pin' : '');
    var wr = w.getBoundingClientRect(), sc = wr.width / w.offsetWidth || 1, ey = (e.clientY - wr.top) / sc, tw2 = tip.offsetWidth, th = tip.offsetHeight, x = (e.clientX - wr.left) / sc - tw2 / 2, yv = ey - th - 14;
    x = Math.max(6, Math.min(w.offsetWidth - tw2 - 6, x)); if (yv < 4) yv = ey + 18; tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(yv) + 'px)';
  }
  host.addEventListener('pointermove', function (e) {
    if (drag) {
      var p = pt(e); if (Math.abs(e.clientX - drag.cx) + Math.abs(e.clientY - drag.cy) > 4) moved = true;
      if (drag.m) { if (moved && drag.m.set) { var ll = last.toLL(p[0], p[1]); drag.m.set(+ll[0].toFixed(5), +ll[1].toFixed(5)); sched(); } }
      else if (view.k > 1) { view.x = drag.vx + (p[0] - drag.x); view.y = drag.vy + (p[1] - drag.y); clampView(); sched(); }
      return;
    }
    if (pinned || animT != null || e.pointerType === 'touch' || (cfg.show || {}).tooltip === false) return;
    var t = e.target.closest && e.target.closest('[data-c],[data-m]'); if (t) showTip(t, e); else hideTip();
  });
  host.addEventListener('pointerleave', function () { if (!pinned && !drag) hideTip(); });
  host.addEventListener('pointerdown', function (e) {
    if (o.autoplay && pl.playing()) pl.stop();
    var p = pt(e); moved = false;
    drag = { x: p[0], y: p[1], cx: e.clientX, cy: e.clientY, vx: view.x, vy: view.y, m: o.edit && (!(o.busy && o.busy()) || (e.target.closest && e.target.closest('[data-h]'))) ? grab(cfg, e.target, o.sel) : null }; if (drag.m && !drag.m.set) drag.m = null;
    if (drag.m || view.k > 1) { try { host.setPointerCapture(e.pointerId); } catch (er) {} hideTip(); }
  });
  host.addEventListener('pointerup', function (e) {
    var d = drag; drag = null; if (!d) return;
    if (d.m && moved) { if (o.onMove) o.onMove(d.m); return; }
    if (moved) return;
    var el2 = document.elementFromPoint(e.clientX, e.clientY), t = el2 && el2.closest && el2.closest('[data-c],[data-m]'), gE = el2 && el2.closest && el2.closest('[data-g],[data-h],[data-hm],[data-hr]'), hE = el2 && el2.closest && el2.closest('[data-h]'), p = pt(e), m = last.map;
    if (hE && o.onHandle) { var hq = hE.getAttribute('data-h').split(':'); if (o.onHandle(hq[0], +hq[1]) === true) return; }
    if (o.onPick && p[1] >= m[1] && p[1] <= m[1] + m[3]) { if (o.onPick(last.toLL(p[0], p[1]), t && t.getAttribute('data-c'), t && t.getAttribute('data-m'), gE && (gE.getAttribute('data-g') || (gE.getAttribute('data-h') || gE.getAttribute('data-hm') || gE.getAttribute('data-hr') || '').split(':')[0])) === true) return; }
    if ((cfg.show || {}).tooltip === false) return;
    if (t && (e.pointerType === 'touch' || t.getAttribute('data-m'))) { if (pinned === t) hideTip(); else { showTip(t, e, true); pinned = t; } } else if (pinned) hideTip();
  });
  host.addEventListener('pointercancel', function () { drag = null; });
  zb.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-z') === 'play') { view.k = 1; view.x = view.y = 0; pl.play(); return; } var k = Math.max(1, Math.min(8, view.k * (b.getAttribute('data-z') === 'in' ? 1.6 : 1 / 1.6))); if (k < 1.05) k = 1; var r = k / view.k; view.x *= r; view.y *= r; view.k = k; if (k === 1) { view.x = view.y = 0; } clampView(); hideTip(); render(); });
  function table() {
    var rows = pack.focus.map(function (f) { var v = rowVal(cfg, f.c), nv = parseNum(v); return v == null ? '' : '<tr><th scope="row">' + esc(f.n) + '</th><td>' + esc(isNaN(nv) ? v : fmt(nv, cfg)) + '</td></tr>'; }).join('');
    var ms = (cfg.markers || []).map(function (m) { return '<li>' + esc(m.name || 'Locatie') + (m.desc ? ': ' + esc(m.desc) : '') + '</li>'; }).join('');
    sr.innerHTML = (rows && cfg.type !== 'locator' ? '<table><caption>' + esc((cfg.text || {}).title || 'Gegevens bij de kaart') + '</caption>' + rows + '</table>' : '') + (ms ? '<ul>' + ms + '</ul>' : '');
  }
  var ro = null; if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (!drag) sched(); }); ro.observe(el); } else window.addEventListener('resize', sched);
  render(); table();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) render(); });
  if (o.autoplay && cfg.anim && cfg.anim.on && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { if (window.IntersectionObserver) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); pl.play(); } }, { threshold: 0.35 }); io.observe(el); } else pl.play(); }
  return { update: function (c, p, opt) { cfg = c; pack = p; if (opt) for (var k in opt) o[k] = opt[k]; pinned = null; tip.className = 'rk-tip'; render(); table(); }, resetView: function () { view.k = 1; view.x = view.y = 0; }, setTime: function (t) { animT = t; render(); }, last: function () { return last; }, destroy: function () { dead = true; pl.stop = function () {}; cancelAnimationFrame(raf); if (ro) ro.disconnect(); el.innerHTML = ''; } };
}
window.RTVKaart = { themeOf: themeOf, ICON_GROUPS: ICON_GROUPS, timeline: timeline, animState: animState, player: player, svgImage: svgImage, eio: eio, overlay: overlay, grab: grab, ICONS: ICONS, CSS: CSS, fmtKm: fmtKm, tipHtml: null, compose: compose, mount: mount, THEMES: THEMES, RAMPS: RAMPS, P: P, CATS: CATS, parseNum: parseNum, fmt: fmt, ramp: ramp, buildScale: buildScale, decode: decode, dline: dline, inPolys: inPolys, esc: esc };
})();
