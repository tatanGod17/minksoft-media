// Genera biblioteca/datos/paises.json: países del mundo (Natural Earth 1:50m, dominio público, vía world-atlas)
// proyectados con la MISMA proyección del mapa de viajes (lienzo 1600x830), con nombre en español,
// punto para el rótulo y caja del polígono principal.
// Uso (solo si hay que regenerarlo): npm i world-atlas@2.0.2 topojson-client@3.1.0 i18n-iso-countries@7.11.3 d3-polygon@3.0.1
//   NODE_PATH=<carpeta>/node_modules node tools/video/gen_mapa.js
const fs = require('fs'), path = require('path');
const topo = require('world-atlas/countries-50m.json');
const { feature } = require('topojson-client');
const iso = require('i18n-iso-countries');
iso.registerLocale(require('i18n-iso-countries/langs/es.json'));
const { polygonCentroid, polygonArea } = require('d3-polygon');

const proj = (lon, lat) => [800.1 + 4.4371 * lon - 0.000216 * lon * lat * lat, 415.03 - 5.1549 * lat + 0.00000849 * lat * lat * lat];
// nombres cortos como se dicen en Colombia
const CORTO = { US: 'Estados Unidos', GB: 'Reino Unido', RU: 'Rusia', KR: 'Corea del Sur', KP: 'Corea del Norte', IR: 'Irán', SY: 'Siria', VE: 'Venezuela', BO: 'Bolivia', TZ: 'Tanzania', CD: 'R. D. del Congo', CG: 'Congo', VN: 'Vietnam', LA: 'Laos', TW: 'Taiwán', MD: 'Moldavia', CZ: 'Chequia', NL: 'Países Bajos', AE: 'Emiratos Árabes Unidos', DO: 'Rep. Dominicana', CF: 'Rep. Centroafricana', BA: 'Bosnia', MK: 'Macedonia del Norte', PS: 'Palestina', VA: 'Vaticano', FM: 'Micronesia' };
const fc = feature(topo, topo.objects.countries);
const out = {};
for (const f of fc.features) {
  const a2 = iso.numericToAlpha2(f.id) || (f.properties.name === 'Kosovo' ? 'XK' : (f.properties.name === 'N. Cyprus' ? 'CYN' : (f.properties.name === 'Somaliland' ? 'SOL' : null)));
  if (!a2) continue;
  const g = f.geometry; if (!g) continue;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  let d = '', best = null, bestA = 0;
  for (const poly of polys) {
    poly.forEach((ring, ri) => {
      // cortar anillos que cruzan el antimeridiano (saltos grandes) en tramos
      let pts = ring.map(([lo, la]) => proj(lo, la)).map(([x, y]) => [Math.round(x * 5) / 5, Math.round(y * 5) / 5]);
      const clean = [pts[0]];
      for (let i = 1; i < pts.length; i++) { const p = clean[clean.length - 1]; if (p[0] !== pts[i][0] || p[1] !== pts[i][1]) clean.push(pts[i]); }
      if (clean.length < 3) return;
      d += 'M' + clean.map(p => p[0] + ',' + p[1]).join('L') + 'Z';
      if (ri === 0) { const A = Math.abs(polygonArea(clean)); if (A > bestA) { bestA = A; best = clean; } }
    });
  }
  if (!best) continue;
  const c = polygonCentroid(best);
  const xs = best.map(p => p[0]), ys = best.map(p => p[1]);
  const n = CORTO[a2] || iso.getName(a2, 'es') || f.properties.name;
  const prev = out[a2]; // varios territorios pueden compartir código (p. ej. islas de Australia): se unen y manda el polígono más grande
  if (prev && prev._A >= bestA) { prev.d += d; continue; }
  out[a2] = { n, d: (prev ? prev.d : '') + d, c: [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10], b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], _A: bestA };
}
for (const k in out) delete out[k]._A;
const dest = path.join(__dirname, 'biblioteca', 'datos', 'paises.json');
fs.writeFileSync(dest, JSON.stringify(out));
console.log('OK', Object.keys(out).length, 'países →', dest, (fs.statSync(dest).size / 1024).toFixed(0) + ' KB');
