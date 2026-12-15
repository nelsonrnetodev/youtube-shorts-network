import {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoCentroid, geoMercator, geoPath, geoRotation} from 'd3-geo';
import {feature, merge} from 'topojson-client';
import type {Feature, FeatureCollection, Geometry, Position} from 'geojson';
import type {GeometryCollection, Topology} from 'topojson-specification';
import world from 'world-atlas/countries-50m.json';
import {SceneProps} from './SceneView';
import {clamp, ease, progress} from '../util';

// Natural Earth (public domain) via world-atlas (ISC).
const topo = world as unknown as Topology<{countries: GeometryCollection}>;
const countries = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, {name: string}>;

// ISO 3166-1 numeric codes of African countries and territories, plus unnumbered Somaliland.
const AFRICA_IDS = new Set(['012', '024', '204', '072', '854', '108', '120', '132', '140', '148', '174', '178', '180', '262', '818', '226', '232',
  '748', '231', '266', '270', '288', '324', '624', '384', '404', '426', '430', '434', '450', '454', '466', '478', '480', '504', '508', '516',
  '562', '566', '646', '678', '686', '690', '694', '706', '710', '728', '729', '834', '768', '788', '800', '732', '894', '716']);
const isAfrica = (g: {id?: string | number; properties?: {name?: string}}) =>
  AFRICA_IDS.has(String(g.id)) || g.properties?.name === 'Somaliland';

const ISO3: Record<string, string> = {GRL: '304', BRA: '076', USA: '840', CAN: '124', RUS: '643', AUS: '036', COD: '180', IND: '356', CHN: '156'};

const region = (code: string): Feature<Geometry> | null => {
  if (code === 'AFRICA') {
    const geoms = topo.objects.countries.geometries.filter((g) => isAfrica(g as never));
    return {type: 'Feature', properties: {}, geometry: merge(topo, geoms as never)};
  }
  const id = ISO3[code] ?? code;
  return (countries.features.find((f) => String(f.id) === id) as Feature<Geometry>) ?? null;
};

const mapCoords = (g: Geometry, fn: (p: Position) => Position): Geometry => {
  const ring = (r: Position[]) => r.map(fn);
  switch (g.type) {
    case 'Polygon': return {...g, coordinates: g.coordinates.map(ring)};
    case 'MultiPolygon': return {...g, coordinates: g.coordinates.map((p) => p.map(ring))};
    default: return g;
  }
};

/** Move a shape across the globe without changing its true size (great-circle rotation). */
const moveTo = (f: Feature<Geometry>, from: [number, number], to: [number, number]): Feature<Geometry> => {
  const a = geoRotation([-from[0], -from[1]]);
  const b = geoRotation([-to[0], -to[1]]);
  return {...f, geometry: mapCoords(f.geometry, (p) => b.invert(a(p as [number, number])) as Position)};
};

export const MapScene: React.FC<SceneProps> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = theme.colors;
  const water = c.water ?? c.bg;
  const mode = scene.kv.mode ?? 'mercator';
  const codes = (scene.kv.highlight ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const dur = (scene.end - scene.start) * fps;

  const projection = useMemo(
    () => geoMercator().fitExtent([[60, 300], [1020, 1130]], {type: 'MultiPoint', coordinates: [[-62, -36], [62, 83]]}),
    [],
  );
  const path = geoPath(projection);
  const shapes = useMemo(() => codes.map((code) => ({code, f: region(code)})), [scene.kv.highlight]);

  const appear = progress(frame, 0, 10);
  const move = interpolate(frame, [0.15 * dur, 0.85 * dur], [0, 1], {...clamp, easing: ease});
  const fills = [c.accent, c.muted ?? c.fg];
  const labelOf: Record<string, string> = {GRL: 'GREENLAND', AFRICA: 'AFRICA'};

  return (
    <AbsoluteFill>
      <svg width="1080" height="1920">
        <rect x="40" y="280" width="1000" height="870" rx="28" fill={water} opacity={0.75} />
        <g clipPath="url(#frame)">
          <clipPath id="frame"><rect x="40" y="280" width="1000" height="870" rx="28" /></clipPath>
          {countries.features.map((f, i) => (
            <path key={i} d={path(f) ?? ''} fill={c.bg} stroke={c.fg} strokeOpacity={0.28} strokeWidth={0.8} />
          ))}
          {[...shapes.map((x, i) => ({...x, i}))].sort((a, b) => (mode === 'truesize' ? (a.i === 0 ? 1 : 0) - (b.i === 0 ? 1 : 0) : 0)).map(({code, f, i}) => {
            if (!f) return null;
            const moving = mode === 'truesize' && i === 0;
            if (!moving) {
              return <path key={code} d={path(f) ?? ''} fill={fills[i % 2]} opacity={0.9 * appear} stroke={c.fg} strokeWidth={1.2} />;
            }
            const target = shapes[1]?.f ? (geoCentroid(shapes[1].f) as [number, number]) : ([20, 2] as [number, number]);
            const from = geoCentroid(f) as [number, number];
            const to: [number, number] = [from[0] + (target[0] - from[0]) * move, from[1] + (target[1] - from[1]) * move];
            return (
              <g key={code}>
                <path d={path(f) ?? ''} fill="none" stroke={c.accent} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
                <path d={path(moveTo(f, from, to)) ?? ''} fill={c.accent} opacity={0.92} stroke={c.fg} strokeWidth={1.4} />
              </g>
            );
          })}
        </g>
        {mode !== 'truesize'
          ? shapes.map(({code, f}) => {
              if (!f || !labelOf[code]) return null;
              const [x, y] = projection(geoCentroid(f) as [number, number]) ?? [0, 0];
              return (
                <text key={code} x={x} y={y + 12} textAnchor="middle" fontFamily={theme.display} fontWeight={900} fontSize={40}
                  letterSpacing={3} fill="#fff" stroke={c.fg} strokeWidth={6} paintOrder="stroke" opacity={appear}>{labelOf[code]}</text>
              );
            })
          : null}
      </svg>
      {scene.kv.label || mode === 'truesize' ? (
        <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{fontFamily: theme.text, fontWeight: 600, fontSize: 34, letterSpacing: 3, textTransform: 'uppercase', color: '#fff',
            background: c.fg, padding: '8px 18px', borderRadius: 10, opacity: appear}}>
            {scene.kv.label ?? 'Same projection · real size'}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
