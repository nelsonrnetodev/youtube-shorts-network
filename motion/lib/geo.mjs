// Map geometry for the maps design (ch07): Natural Earth (public domain) via world-atlas (ISC),
// projected with d3-geo. Prints one JSON document on stdout. Usage:
//   node lib/geo.mjs '{"extent":[[40,300],[1040,1250]],"fit":[[-62,-36],[62,83]],"focus":["GRL","AFRICA"]}'
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {geoMercator, geoPath, geoCentroid, geoArea, geoCircle, geoGraticule10} from 'd3-geo';
import {feature, merge} from 'topojson-client';

const require = createRequire(import.meta.url);
const w50 = require('world-atlas/countries-50m.json');
const w110 = require('world-atlas/countries-110m.json');
const opts = JSON.parse(process.argv[2] || '{}');
const extent = opts.extent || [[40, 300], [1040, 1250]];
const fit = opts.fit || [[-62, -36], [62, 83]];

// ISO 3166-1 numeric codes of African countries and territories (+ unnumbered Somaliland).
const AFRICA = new Set(['012','024','204','072','854','108','120','132','140','148','174','178','180','262','818','226','232',
  '748','231','266','270','288','324','624','384','404','426','430','434','450','454','466','478','480','504','508','516',
  '562','566','646','678','686','690','694','706','710','728','729','834','768','788','800','732','894','716']);
const ISO = {GRL: '304', BRA: '076', USA: '840', CAN: '124', RUS: '643', AUS: '036', COD: '180', IND: '356', CHN: '156'};
const isAfrica = (g) => AFRICA.has(String(g.id)) || g.properties?.name === 'Somaliland';

const region = (topo, code) => {
  if (code === 'AFRICA') {
    return {type: 'Feature', properties: {name: 'Africa'},
      geometry: merge(topo, topo.objects.countries.geometries.filter(isAfrica))};
  }
  const all = feature(topo, topo.objects.countries).features;
  return all.find((f) => String(f.id) === (ISO[code] || code)) || null;
};

// Keep the shapes that read at video size: drop islands under `min` steradians.
const trim = (f, min) => {
  if (f.geometry.type !== 'MultiPolygon') return f;
  const polys = f.geometry.coordinates.filter((p) => geoArea({type: 'Polygon', coordinates: p}) > min);
  return {...f, geometry: {type: 'MultiPolygon', coordinates: polys}};
};

const proj = geoMercator().fitExtent(extent, {type: 'MultiPoint', coordinates: fit});
const path = geoPath(proj);
const r = (n) => Math.round(n * 10) / 10;
const focus = (opts.focus || []).map((code) => {
  const f = trim(region(w50, code), 2e-6);
  const c = geoCentroid(f);
  const [x, y] = proj(c);
  // 4π sr = 510.1M km² (spherical Earth): the area in km² is printed for the record, never shown.
  return {code, d: path(f), centroid: c, xy: [r(x), r(y)], km2: Math.round(geoArea(f) / (4 * Math.PI) * 510.1e6), geo: f};
});
const skip = new Set(['304']);
const world = feature(w110, w110.objects.countries).features
  .filter((f) => !skip.has(String(f.id)) && !isAfrica(f) && String(f.id) !== '010')
  .map((f) => path(f)).filter(Boolean);
const parallels = [0, 20, 40, 60, 75].map((lat) => ({lat, y: r(proj([0, lat])[1])}));
const circles = (opts.circles || []).map(([lon, lat, deg]) => ({lon, lat, d: path(geoCircle().center([lon, lat]).radius(deg)())}));
process.stdout.write(JSON.stringify({
  projection: {scale: proj.scale(), translate: proj.translate()},
  extent, world, focus, parallels, circles, graticule: path(geoGraticule10()),
}));
